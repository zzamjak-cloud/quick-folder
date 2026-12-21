//! 접근 허용 루트
//!
//! MCP 서버는 AI 에이전트가 호출한다. 에이전트가 임의 경로를 건드리지 못하도록
//! `QF_MCP_ROOTS`에 나열된 디렉토리 밖은 전부 거부한다.
//! **환경변수가 비어 있으면 아무 경로도 허용하지 않는다** — 명시적 옵트인이 기본이다.

use std::path::{Path, PathBuf};
use std::sync::Mutex;
use std::time::SystemTime;

use quickfolder_core::mcp_setup::{self, ConfigFormat};
use quickfolder_core::path_guard::normalize;

/// 허용 루트를 따라 읽을 클라이언트 설정 파일
struct Source {
    path: PathBuf,
    format: ConfigFormat,
    /// 마지막으로 읽었을 때의 (수정 시각, 크기). 그대로면 다시 파싱하지 않는다
    stamp: Option<(SystemTime, u64)>,
    /// 마지막으로 읽은 루트 값. 항목이 없어졌으면 `None`
    value: Option<String>,
}

struct State {
    allowed: Vec<PathBuf>,
    sources: Vec<Source>,
}

pub struct Roots {
    state: Mutex<State>,
}

fn split(value: &str) -> impl Iterator<Item = PathBuf> + '_ {
    std::env::split_paths(value)
        .filter(|p| !p.as_os_str().is_empty())
        .map(|p| normalize(&p))
}

impl Roots {
    /// 환경변수에서 읽는다. 구분자는 OS 표준(`:` / `;`).
    ///
    /// 환경변수는 프로세스가 뜰 때 한 번 정해지므로, 그것만 보면 앱에서 허용 폴더를
    /// 추가해도 AI 클라이언트를 재시작하기 전까지 반영되지 않는다. 그래서 시작할 때
    /// **같은 값이 적혀 있던 클라이언트 설정 파일**을 기억해 두고 검사 때마다 따라 읽는다.
    /// `pinned_var` 가 설정돼 있으면 따라 읽지 않는다.
    pub fn from_env(var: &str, pinned_var: &str) -> Self {
        let value = std::env::var(var).unwrap_or_default();
        if value.is_empty() || std::env::var_os(pinned_var).is_some() {
            return Self::following(&value, Vec::new());
        }
        let sources = mcp_setup::CLIENTS
            .iter()
            .filter_map(|client| Some((mcp_setup::config_path(client.id)?, client.format)))
            .filter(|(path, format)| {
                matches!(mcp_setup::registered_roots_at(path, *format), Ok(Some(v)) if v == value)
            })
            .collect();
        Self::following(&value, sources)
    }

    /// `value` 로 시작하고, 이후로는 `sources` 설정 파일에 적힌 루트를 따라간다.
    fn following(value: &str, sources: Vec<(PathBuf, ConfigFormat)>) -> Self {
        Self {
            state: Mutex::new(State {
                allowed: split(value).collect(),
                sources: sources
                    .into_iter()
                    .map(|(path, format)| Source {
                        path,
                        format,
                        stamp: None,
                        value: Some(value.to_string()),
                    })
                    .collect(),
            }),
        }
    }

    #[cfg(test)]
    pub fn new(allowed: Vec<PathBuf>) -> Self {
        Self {
            state: Mutex::new(State {
                allowed: allowed.iter().map(|p| normalize(p)).collect(),
                sources: Vec::new(),
            }),
        }
    }

    /// 설정 파일이 바뀌었으면 다시 읽어 반영한 뒤의 허용 루트
    pub fn list(&self) -> Vec<PathBuf> {
        let mut state = self.state.lock().unwrap_or_else(|e| e.into_inner());
        let mut changed = false;
        for source in &mut state.sources {
            let stamp = std::fs::metadata(&source.path)
                .ok()
                .and_then(|m| Some((m.modified().ok()?, m.len())));
            if stamp.is_some() && stamp == source.stamp {
                continue;
            }
            // 파싱 실패는 쓰는 도중일 수 있다 — 직전 값을 유지하고 다음 검사 때 다시 읽는다
            if let Ok(value) = mcp_setup::registered_roots_at(&source.path, source.format) {
                source.stamp = stamp;
                if value != source.value {
                    source.value = value;
                    changed = true;
                }
            }
        }
        if changed {
            // 같은 값으로 시작한 설정 파일이 여럿일 수 있다. 등록이 남아 있는 쪽을 모두 합친다
            let mut allowed: Vec<PathBuf> = Vec::new();
            for value in state.sources.iter().filter_map(|s| s.value.as_deref()) {
                for root in split(value) {
                    if !allowed.contains(&root) {
                        allowed.push(root);
                    }
                }
            }
            state.allowed = allowed;
        }
        state.allowed.clone()
    }

    pub fn is_empty(&self) -> bool {
        self.list().is_empty()
    }

    /// 경로가 허용 루트 안인지 확인하고 정규화된 경로를 돌려준다.
    pub fn check(&self, path: &str) -> Result<PathBuf, String> {
        let allowed = self.list();
        if allowed.is_empty() {
            return Err(
                "허용된 루트가 없습니다. QF_MCP_ROOTS 환경변수에 접근을 허용할 디렉토리를 지정하세요."
                    .to_string(),
            );
        }
        let candidate = normalize(Path::new(path));
        if allowed.iter().any(|root| candidate.starts_with(root)) {
            Ok(candidate)
        } else {
            Err(format!(
                "허용 루트 밖의 경로입니다: {} (허용: {})",
                candidate.display(),
                allowed
                    .iter()
                    .map(|p| p.display().to_string())
                    .collect::<Vec<_>>()
                    .join(", ")
            ))
        }
    }

    /// 여러 경로를 한 번에 검사한다. 하나라도 벗어나면 실패.
    pub fn check_all(&self, paths: &[String]) -> Result<Vec<PathBuf>, String> {
        paths.iter().map(|p| self.check(p)).collect()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn temp_dir(name: &str) -> PathBuf {
        let dir = std::env::temp_dir().join(format!("qf_roots_{}_{}", name, std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(dir.join("inside")).unwrap();
        dir
    }

    #[test]
    fn empty_allowlist_denies_everything() {
        let roots = Roots::new(vec![]);
        assert!(roots.is_empty());
        assert!(roots.check("/tmp").is_err(), "옵트인 전에는 전부 거부");
    }

    #[test]
    fn allows_paths_under_root_and_rejects_outside() {
        let dir = temp_dir("basic");
        let roots = Roots::new(vec![dir.clone()]);

        assert!(roots.check(dir.join("inside").to_str().unwrap()).is_ok());
        assert!(roots.check("/etc").is_err(), "루트 밖 거부");

        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn rejects_parent_traversal_escape() {
        let dir = temp_dir("traversal");
        let roots = Roots::new(vec![dir.join("inside")]);

        // inside/../ 로 루트를 빠져나가는 경로는 거부돼야 한다
        let escape = dir.join("inside").join("..").join("outside.txt");
        assert!(
            roots.check(escape.to_str().unwrap()).is_err(),
            "..로 루트를 벗어나면 거부해야 한다"
        );

        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn allows_not_yet_existing_output_path_inside_root() {
        let dir = temp_dir("output");
        let roots = Roots::new(vec![dir.clone()]);

        let target = dir.join("inside").join("new").join("out.png");
        let checked = roots
            .check(target.to_str().unwrap())
            .expect("아직 없는 출력 경로도 루트 안이면 허용");
        assert!(checked.ends_with("out.png"));

        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn follows_root_changes_in_client_config() {
        let dir = temp_dir("follow");
        let added = dir.join("added");
        std::fs::create_dir_all(&added).unwrap();
        let cfg = dir.join("client.json");
        let write = |roots: &str| {
            let json = serde_json::json!({"mcpServers": {"quickfolder": {"command": "qf-mcp", "env": {"QF_MCP_ROOTS": roots}}}});
            std::fs::write(&cfg, json.to_string()).unwrap();
        };
        let inside = dir.join("inside").display().to_string();
        write(&inside);
        let roots = Roots::following(&inside, vec![(cfg.clone(), ConfigFormat::Json)]);
        assert!(roots.check(added.to_str().unwrap()).is_err());

        // 앱에서 폴더를 추가하면 재시작 없이 열린다
        let joined = std::env::join_paths([dir.join("inside"), added.clone()]).unwrap();
        write(joined.to_str().unwrap());
        assert!(roots.check(added.to_str().unwrap()).is_ok());

        // 등록을 해제하면 닫힌다
        std::fs::write(&cfg, "{}").unwrap();
        assert!(roots.check(added.to_str().unwrap()).is_err());

        let _ = std::fs::remove_dir_all(&dir);
    }
}
