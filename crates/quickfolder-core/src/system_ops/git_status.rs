//! 폴더의 Git 상태 조회 (파일 카드 배지·브랜치 표시용)
//! 시스템 `git` CLI를 호출한다. git이 없거나 저장소가 아니면 None.

use std::collections::HashMap;
use std::process::Command;

/// 한 폴더의 Git 상태
#[derive(serde::Serialize, Debug, PartialEq)]
pub struct GitDirStatus {
    pub branch: Option<String>,
    /// 폴더 바로 아래 항목 이름 → "modified" | "added" | "untracked" | "conflict"
    pub statuses: HashMap<String, String>,
}

fn git_command(dir: &str) -> Command {
    let mut cmd = Command::new("git");
    cmd.arg("-C").arg(dir);
    // 사용자가 돌리는 git과 index.lock을 다투지 않도록 읽기 전용으로 실행
    cmd.env("GIT_OPTIONAL_LOCKS", "0");
    #[cfg(target_os = "windows")]
    {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(crate::constants::windows::CREATE_NO_WINDOW);
    }
    cmd
}

pub async fn get_git_status(dir: String) -> Result<Option<GitDirStatus>, String> {
    tokio::task::spawn_blocking(move || get_git_status_blocking(&dir))
        .await
        .map_err(|e| format!("Git 상태 조회 태스크 실패: {}", e))
}

fn get_git_status_blocking(dir: &str) -> Option<GitDirStatus> {
    if crate::helpers::is_cloud_path(dir) || !std::path::Path::new(dir).is_dir() {
        return None;
    }
    // 저장소 루트 기준 현재 폴더의 접두 경로 (예: "src/app/"). 저장소가 아니면 실패한다.
    let prefix_out = git_command(dir)
        .args(["rev-parse", "--show-prefix"])
        .output()
        .ok()?;
    if !prefix_out.status.success() {
        return None;
    }
    let prefix = String::from_utf8_lossy(&prefix_out.stdout)
        .trim_end_matches(['\n', '\r'])
        .to_string();

    let status_out = git_command(dir)
        .args(["status", "--porcelain=v1", "-z", "--branch", "--", "."])
        .output()
        .ok()?;
    if !status_out.status.success() {
        return None;
    }
    Some(parse_porcelain(
        &String::from_utf8_lossy(&status_out.stdout),
        &prefix,
    ))
}

// `git status --porcelain=v1 -z --branch` 출력 해석. 경로는 저장소 루트 기준이다.
fn parse_porcelain(output: &str, prefix: &str) -> GitDirStatus {
    let mut branch = None;
    let mut statuses: HashMap<String, String> = HashMap::new();
    let mut records = output.split('\0');

    while let Some(record) = records.next() {
        if let Some(head) = record.strip_prefix("## ") {
            let name = head
                .strip_prefix("No commits yet on ")
                .unwrap_or(head)
                .split("...")
                .next()
                .unwrap_or(head);
            branch = Some(name.to_string());
            continue;
        }
        if record.len() < 4 {
            continue;
        }
        let (xy, path) = (&record[..2], &record[3..]);
        // 이름 변경·복사는 원래 경로가 다음 레코드로 따라온다
        if xy.starts_with('R') || xy.starts_with('C') {
            records.next();
        }
        let Some(rest) = path.strip_prefix(prefix) else {
            continue;
        };
        let mut parts = rest.splitn(2, '/');
        let child = parts.next().unwrap_or("");
        if child.is_empty() {
            continue;
        }
        // 하위 경로의 변경은 폴더에 "modified"로 올린다 (통째로 미추적인 폴더는 "dir/" 한 줄로 온다)
        let nested = parts.next().is_some_and(|tail| !tail.is_empty());
        let status = if xy.contains('U') || xy == "AA" || xy == "DD" {
            "conflict"
        } else if nested {
            "modified"
        } else if xy == "??" {
            "untracked"
        } else if xy.starts_with('A') {
            "added"
        } else {
            "modified"
        };
        let rank = |s: &str| match s {
            "conflict" => 3,
            "modified" => 2,
            "added" => 1,
            _ => 0,
        };
        let current = statuses.get(child).map(|s| rank(s)).unwrap_or(-1);
        if rank(status) > current {
            statuses.insert(child.to_string(), status.to_string());
        }
    }

    GitDirStatus { branch, statuses }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_branch_and_maps_paths_to_direct_children() {
        let output = "## develop...origin/develop [ahead 1]\0 M src/app/main.ts\0?? src/app/new.txt\0\
                      ?? src/app/assets/\0A  src/app/lib/added.ts\0R  src/app/renamed.ts\0src/app/old.ts\0\
                      UU src/app/lib/conflict.ts\0 M other/outside.ts\0";
        let status = parse_porcelain(output, "src/app/");

        assert_eq!(status.branch.as_deref(), Some("develop"));
        assert_eq!(status.statuses.get("main.ts").map(String::as_str), Some("modified"));
        assert_eq!(status.statuses.get("new.txt").map(String::as_str), Some("untracked"));
        assert_eq!(status.statuses.get("assets").map(String::as_str), Some("untracked"));
        assert_eq!(status.statuses.get("renamed.ts").map(String::as_str), Some("modified"));
        assert_eq!(status.statuses.get("lib").map(String::as_str), Some("conflict"));
        assert!(!status.statuses.contains_key("old.ts"));
        assert!(!status.statuses.contains_key("other"));
    }

    #[test]
    fn parses_repository_without_commits() {
        let status = parse_porcelain("## No commits yet on main\0?? a.txt\0", "");
        assert_eq!(status.branch.as_deref(), Some("main"));
        assert_eq!(status.statuses.get("a.txt").map(String::as_str), Some("untracked"));
    }

    #[test]
    fn reads_real_repository_and_returns_none_outside() {
        let root = std::env::temp_dir().join(format!("qf_git_status_{}", std::process::id()));
        std::fs::remove_dir_all(&root).ok();
        std::fs::create_dir_all(&root).unwrap();
        let dir = root.to_string_lossy().to_string();
        // git이 없는 환경에서는 검증할 수 없다
        if Command::new("git").arg("--version").output().is_err() {
            return;
        }
        assert_eq!(get_git_status_blocking(&dir), None);

        assert!(git_command(&dir).args(["init", "-q"]).status().unwrap().success());
        std::fs::write(root.join("new.txt"), "x").unwrap();
        let status = get_git_status_blocking(&dir).expect("repo status");
        assert!(status.branch.is_some());
        assert_eq!(status.statuses.get("new.txt").map(String::as_str), Some("untracked"));
        std::fs::remove_dir_all(root).ok();
    }
}
