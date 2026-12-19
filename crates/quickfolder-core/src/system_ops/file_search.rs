//! 파일 검색 및 최근 파일 조회 모듈
//! Spotlight/Windows Search Index 활용 + walkdir 폴백

use super::super::constants::{
    DUPLICATE_SCAN_MAX_DEPTH, MAX_DUPLICATE_GROUPS, MAX_DUPLICATE_SCAN_FILES, SEARCH_MAX_DEPTH,
};
use super::super::types::{classify_file, entry_kind, file_identity, FileEntry};
use crate::helpers::{is_hidden_file, is_system_filename};

#[cfg(target_os = "windows")]
use super::super::constants::windows::*;
#[cfg(target_os = "windows")]
use crate::helpers::is_system_file;

// ===== 최근 변경 파일 조회 =====

// 지정된 루트 디렉토리들에서 최근 N일 이내 변경된 파일 조회
// spawn_blocking으로 네트워크 파일시스템 차단 방지
pub async fn get_recent_files(roots: Vec<String>, days: u32) -> Result<Vec<FileEntry>, String> {
    tokio::task::spawn_blocking(move || -> Result<Vec<FileEntry>, String> {
        let now = std::time::SystemTime::now();
        let cutoff = std::time::Duration::from_secs(days as u64 * 24 * 60 * 60);
        let mut results: Vec<FileEntry> = Vec::new();

        for root in &roots {
            let root_path = std::path::Path::new(root);
            if !root_path.is_dir() {
                continue;
            }
            // 1단계 깊이만 스캔 (재귀 X → 성능 보장)
            let entries = match std::fs::read_dir(root_path) {
                Ok(e) => e,
                Err(_) => continue,
            };
            for entry in entries.flatten() {
                let meta = match entry.metadata() {
                    Ok(m) => m,
                    Err(_) => continue,
                };
                // 디렉토리 제외 (파일만)
                if meta.is_dir() {
                    continue;
                }

                let name = entry.file_name().to_string_lossy().to_string();

                // 숨김 파일 제외
                if is_hidden_file(&name) {
                    continue;
                }

                // 시스템/임시 파일 제외
                if is_system_filename(&name) {
                    continue;
                }

                // Windows: 숨김(HIDDEN) 또는 시스템(SYSTEM) 속성 파일 제외
                #[cfg(target_os = "windows")]
                {
                    if is_system_file(&meta) {
                        continue;
                    }
                }
                let modified = meta
                    .modified()
                    .ok()
                    .and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok())
                    .map(|d| d.as_millis() as u64)
                    .unwrap_or(0);

                // 최근 N일 이내 변경된 파일만
                let file_age = now
                    .duration_since(meta.modified().unwrap_or(now))
                    .unwrap_or(cutoff);
                if file_age > cutoff {
                    continue;
                }

                let file_type = classify_file(&name);
                results.push(FileEntry {
                    path: entry.path().to_string_lossy().to_string(),
                    is_dir: false,
                    size: meta.len(),
                    modified,
                    identity: file_identity(&meta),
                    file_type,
                    name,
                });
            }
        }

        // 최신순 정렬
        results.sort_by(|a, b| b.modified.cmp(&a.modified));
        // 최대 100개 제한
        results.truncate(100);
        Ok(results)
    })
    .await
    .map_err(|e| format!("최근 파일 조회 실패: {}", e))?
}

// ===== 파일 검색 =====

// 글로벌 파일 검색 (하위 폴더 재귀 탐색)
// macOS: Spotlight 인덱스(mdfind) 활용으로 즉시 검색, 실패 시 walkdir 폴백
// Windows: Windows Search Index(ADODB) 활용, 실패 시 walkdir 폴백
pub async fn search_files(
    root: String,
    query: String,
    max_results: usize,
) -> Result<Vec<FileEntry>, String> {
    tokio::task::spawn_blocking(move || -> Result<Vec<FileEntry>, String> {
        // macOS: mdfind (Spotlight 인덱스) 먼저 시도
        #[cfg(target_os = "macos")]
        {
            if let Ok(entries) = search_with_mdfind(&root, &query, max_results) {
                return Ok(entries);
            }
        }

        // Windows: Windows Search Index (ADODB) 먼저 시도
        #[cfg(target_os = "windows")]
        {
            if let Ok(entries) = search_with_windows_index(&root, &query, max_results) {
                if !entries.is_empty() {
                    return Ok(entries);
                }
            }
        }

        // 폴백: walkdir 기반 직접 탐색
        search_with_walkdir(&root, &query, max_results)
    })
    .await
    .map_err(|e| format!("파일 검색 태스크 실패: {}", e))?
}

// macOS Spotlight 인덱스(mdfind) 기반 즉시 검색
#[cfg(target_os = "macos")]
fn search_with_mdfind(
    root: &str,
    query: &str,
    max_results: usize,
) -> Result<Vec<FileEntry>, String> {
    use std::process::Command;

    let output = Command::new("mdfind")
        .args(["-onlyin", root, "-name", query])
        .output()
        .map_err(|e| format!("mdfind 실행 실패: {}", e))?;

    if !output.status.success() {
        return Err("mdfind 실행 실패".to_string());
    }

    let stdout = String::from_utf8_lossy(&output.stdout);
    let mut result = vec![];

    for line in stdout.lines() {
        if line.is_empty() {
            continue;
        }
        let path = std::path::Path::new(line);

        // 숨김 파일 제외 (경로의 어느 컴포넌트든 .으로 시작하면 제외)
        let has_hidden = path
            .components()
            .any(|c| is_hidden_file(&c.as_os_str().to_string_lossy()));
        if has_hidden {
            continue;
        }

        let meta = match std::fs::metadata(path) {
            Ok(m) => m,
            Err(_) => continue,
        };

        let name = path
            .file_name()
            .map(|n| n.to_string_lossy().to_string())
            .unwrap_or_default();

        let modified = meta
            .modified()
            .ok()
            .and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok())
            .map(|d| d.as_millis() as u64)
            .unwrap_or(0);

        let (is_dir, file_type) = entry_kind(std::path::Path::new(line), &name, meta.is_dir());

        result.push(FileEntry {
            path: line.to_string(),
            is_dir,
            size: if meta.is_dir() { 0 } else { meta.len() },
            modified,
            identity: file_identity(&meta),
            file_type,
            name,
        });

        if result.len() >= max_results {
            break;
        }
    }

    Ok(result)
}

// Windows Search Index (ADODB COM) 기반 즉시 검색
// Windows는 기본적으로 사용자 폴더를 인덱싱하므로 Spotlight과 유사한 속도
#[cfg(target_os = "windows")]
fn search_with_windows_index(
    root: &str,
    query: &str,
    max_results: usize,
) -> Result<Vec<FileEntry>, String> {
    use std::process::Command;

    // SQL 인젝션 방지: 작은따옴표 이스케이프
    let safe_query = query.replace('\'', "''");
    // Windows Search scope는 file:/// URL 형식 사용
    let scope_path = root.replace('\\', "/");
    let scope = if scope_path.starts_with("//") {
        format!("file:{}", scope_path)
    } else {
        format!("file:///{}", scope_path)
    };

    // PowerShell로 Windows Search Index 쿼리 (ADODB COM)
    let ps_script = format!(
        concat!(
            "$ErrorActionPreference='SilentlyContinue';",
            "$c=New-Object -Com ADODB.Connection;",
            "$c.Open('Provider=Search.CollatorDSO;Extended Properties=''Application=Windows'';');",
            "$r=$c.Execute(\"SELECT TOP {} System.ItemPathDisplay FROM SystemIndex ",
            "WHERE SCOPE='{}' AND System.FileName LIKE '%{}%'\");",
            "while(-not $r.EOF){{$r.Fields.Item('System.ItemPathDisplay').Value;$r.MoveNext()}};",
            "if($r){{$r.Close()}};$c.Close()"
        ),
        max_results, scope, safe_query
    );

    use std::os::windows::process::CommandExt;

    let output = Command::new("powershell")
        .args(["-NoProfile", "-NoLogo", "-Command", &ps_script])
        .creation_flags(CREATE_NO_WINDOW)
        .output()
        .map_err(|e| format!("PowerShell 실행 실패: {}", e))?;

    if !output.status.success() {
        return Err("Windows Search Index 쿼리 실패".to_string());
    }

    let stdout = String::from_utf8_lossy(&output.stdout);
    let mut result = vec![];

    for line in stdout.lines() {
        let line = line.trim();
        if line.is_empty() {
            continue;
        }

        let path = std::path::Path::new(line);
        let name = path
            .file_name()
            .map(|n| n.to_string_lossy().to_string())
            .unwrap_or_default();

        // 숨김 파일 제외
        if is_hidden_file(&name) {
            continue;
        }

        let meta = match std::fs::metadata(path) {
            Ok(m) => m,
            Err(_) => continue,
        };

        // Windows 시스템/숨김 파일 제외
        if is_system_file(&meta) {
            continue;
        }

        let modified = meta
            .modified()
            .ok()
            .and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok())
            .map(|d| d.as_millis() as u64)
            .unwrap_or(0);

        let (is_dir, file_type) = entry_kind(std::path::Path::new(line), &name, meta.is_dir());

        result.push(FileEntry {
            path: line.to_string(),
            is_dir,
            size: if meta.is_dir() { 0 } else { meta.len() },
            modified,
            identity: file_identity(&meta),
            file_type,
            name,
        });

        if result.len() >= max_results {
            break;
        }
    }

    Ok(result)
}

// walkdir 기반 직접 재귀 탐색 (인덱스 검색 폴백)
fn search_with_walkdir(
    root: &str,
    query: &str,
    max_results: usize,
) -> Result<Vec<FileEntry>, String> {
    use walkdir::WalkDir;

    let query_lower = query.to_lowercase();
    let mut result = vec![];

    let walker = WalkDir::new(root)
        .max_depth(SEARCH_MAX_DEPTH)
        .follow_links(false)
        .into_iter()
        .filter_entry(|entry| {
            let name = entry.file_name().to_string_lossy();
            // 숨김 파일/디렉토리 전체 서브트리 제외
            if is_hidden_file(&name) {
                return false;
            }
            // Windows 시스템 파일 제외
            #[cfg(target_os = "windows")]
            {
                if let Ok(meta) = entry.metadata() {
                    if is_system_file(&meta) {
                        return false;
                    }
                }
            }
            true
        });

    for entry in walker.flatten() {
        if entry.depth() == 0 {
            continue;
        }

        let name = entry.file_name().to_string_lossy().to_string();
        if !name.to_lowercase().contains(&query_lower) {
            continue;
        }

        let meta = match entry.metadata() {
            Ok(m) => m,
            Err(_) => continue,
        };

        let modified = meta
            .modified()
            .ok()
            .and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok())
            .map(|d| d.as_millis() as u64)
            .unwrap_or(0);

        let (is_dir, file_type) = entry_kind(entry.path(), &name, meta.is_dir());

        result.push(FileEntry {
            path: entry.path().to_string_lossy().to_string(),
            is_dir,
            size: if meta.is_dir() { 0 } else { meta.len() },
            modified,
            identity: file_identity(&meta),
            file_type,
            name,
        });

        if result.len() >= max_results {
            break;
        }
    }

    Ok(result)
}

// ===== 중복 파일 탐색 =====

/// 동일 내용(해시) 파일 그룹
#[derive(serde::Serialize)]
pub struct DuplicateGroup {
    pub size: u64,
    pub files: Vec<FileEntry>,
}

// 폴더 하위를 재귀 탐색해 내용이 동일한 파일 그룹 반환
// 1단계: 크기로 후보 축소 → 2단계: xxh3 해시로 동일 내용 확인
pub async fn find_duplicate_files(root: String) -> Result<Vec<DuplicateGroup>, String> {
    tokio::task::spawn_blocking(move || find_duplicates_blocking(&root))
        .await
        .map_err(|e| format!("중복 파일 탐색 태스크 실패: {}", e))?
}

// 중복·유사 탐색 공용: 폴더 하위의 일반 파일(숨김·시스템 제외)을 수집한다
fn collect_scan_files(root: &str) -> Result<Vec<FileEntry>, String> {
    use std::path::Path;
    use walkdir::WalkDir;

    let root_path = Path::new(root);
    if !root_path.is_dir() {
        return Err("유효한 폴더 경로가 아닙니다".to_string());
    }

    let mut files: Vec<FileEntry> = Vec::new();
    let mut scanned = 0usize;

    let walker = WalkDir::new(root)
        .max_depth(DUPLICATE_SCAN_MAX_DEPTH)
        .follow_links(false)
        .into_iter()
        .filter_entry(|entry| {
            let name = entry.file_name().to_string_lossy();
            if is_hidden_file(&name) {
                return false;
            }
            #[cfg(target_os = "windows")]
            {
                if let Ok(meta) = entry.metadata() {
                    if is_system_file(&meta) {
                        return false;
                    }
                }
            }
            true
        });

    for entry in walker.flatten() {
        if entry.depth() == 0 {
            continue;
        }

        let meta = match entry.metadata() {
            Ok(m) => m,
            Err(_) => continue,
        };
        if meta.is_dir() {
            continue;
        }

        scanned += 1;
        if scanned > MAX_DUPLICATE_SCAN_FILES {
            break;
        }

        let name = entry.file_name().to_string_lossy().to_string();
        if is_system_filename(&name) {
            continue;
        }

        let modified = meta
            .modified()
            .ok()
            .and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok())
            .map(|d| d.as_millis() as u64)
            .unwrap_or(0);

        let size = meta.len();
        let file_type = classify_file(&name);
        let file_entry = FileEntry {
            path: entry.path().to_string_lossy().to_string(),
            is_dir: false,
            size,
            modified,
            identity: file_identity(&meta),
            file_type,
            name,
        };

        files.push(file_entry);
    }

    Ok(files)
}

fn find_duplicates_blocking(root: &str) -> Result<Vec<DuplicateGroup>, String> {
    use std::collections::HashMap;
    use std::io::Read;
    use std::path::Path;
    use xxhash_rust::xxh3::Xxh3;

    // 크기별 파일 후보 수집
    let mut by_size: HashMap<u64, Vec<FileEntry>> = HashMap::new();
    for file_entry in collect_scan_files(root)? {
        by_size.entry(file_entry.size).or_default().push(file_entry);
    }

    // 크기가 같은 파일 2개 이상인 그룹만 해시 비교
    let mut by_hash: HashMap<u64, Vec<FileEntry>> = HashMap::new();

    for (size, candidates) in by_size.into_iter().filter(|(_, v)| v.len() >= 2) {
        // 0바이트 파일은 해시 없이 크기만으로 중복 판정
        if size == 0 {
            by_hash.insert(0, candidates);
            continue;
        }

        for file in candidates {
            let path = Path::new(&file.path);
            let mut file_handle = match std::fs::File::open(path) {
                Ok(f) => f,
                Err(_) => continue,
            };
            let mut hasher = Xxh3::new();
            let mut buf = [0u8; 65536];
            let mut hash_ok = true;
            loop {
                match file_handle.read(&mut buf) {
                    Ok(0) => break,
                    Ok(n) => hasher.update(&buf[..n]),
                    Err(_) => {
                        hash_ok = false;
                        break;
                    }
                }
            }
            if !hash_ok {
                continue;
            }
            let hash = hasher.digest();
            by_hash.entry(hash).or_default().push(file);
        }
    }

    let mut groups: Vec<DuplicateGroup> = by_hash
        .into_iter()
        .filter(|(_, files)| files.len() >= 2)
        .map(|(_, mut files)| {
            files.sort_by(|a, b| a.path.cmp(&b.path));
            let size = files.first().map(|f| f.size).unwrap_or(0);
            DuplicateGroup { size, files }
        })
        .collect();

    // 큰 파일 그룹 우선, 동일 크기면 파일 수 많은 순
    groups.sort_by(|a, b| {
        b.size
            .cmp(&a.size)
            .then_with(|| b.files.len().cmp(&a.files.len()))
    });
    groups.truncate(MAX_DUPLICATE_GROUPS);

    Ok(groups)
}

// ===== 유사 이미지 탐색 =====

/// 지각 해시(dHash 16x16 = 256비트)
type ImageHash = [u64; 4];

// 디코딩 비용이 커서 이미지 수를 제한한다
const MAX_SIMILAR_IMAGES: usize = 5_000;
// 256비트 중 이 값 이하로 다르면 같은 그림으로 본다(리사이즈·재압축·포맷 변환 허용)
const SIMILAR_HASH_DISTANCE: u32 = 16;
const SIMILAR_IMAGE_EXTS: [&str; 10] = [
    "jpg", "jpeg", "png", "gif", "webp", "bmp", "tga", "tif", "tiff", "qoi",
];

// 가로 인접 픽셀의 밝기 비교로 만드는 해시. 단색에 가까운 이미지는 None(전부 서로 일치해 버림).
fn image_dhash(path: &str) -> Option<ImageHash> {
    let img = image::open(path).ok()?.thumbnail_exact(17, 16).to_rgba8();
    let luma = |x: u32, y: u32| -> u32 {
        let p = img.get_pixel(x, y);
        // 투명 영역의 숨은 RGB가 해시를 흔들지 않도록 알파를 곱한다
        (p[0] as u32 * 299 + p[1] as u32 * 587 + p[2] as u32 * 114) * p[3] as u32
    };
    let mut hash = [0u64; 4];
    for y in 0..16u32 {
        for x in 0..16u32 {
            if luma(x, y) > luma(x + 1, y) {
                let bit = (y * 16 + x) as usize;
                hash[bit / 64] |= 1 << (bit % 64);
            }
        }
    }
    let ones: u32 = hash.iter().map(|w| w.count_ones()).sum();
    if ones < 8 {
        return None;
    }
    Some(hash)
}

fn hash_distance(a: &ImageHash, b: &ImageHash) -> u32 {
    a.iter().zip(b).map(|(x, y)| (x ^ y).count_ones()).sum()
}

// 폴더 하위에서 리사이즈·재압축본까지 포함해 "같은 그림"인 이미지 그룹 반환
pub async fn find_similar_images(root: String) -> Result<Vec<DuplicateGroup>, String> {
    tokio::task::spawn_blocking(move || find_similar_images_blocking(&root))
        .await
        .map_err(|e| format!("유사 이미지 탐색 태스크 실패: {}", e))?
}

fn find_similar_images_blocking(root: &str) -> Result<Vec<DuplicateGroup>, String> {
    let mut images: Vec<FileEntry> = collect_scan_files(root)?
        .into_iter()
        .filter(|f| {
            let ext = f.name.rsplit('.').next().unwrap_or("").to_lowercase();
            SIMILAR_IMAGE_EXTS.contains(&ext.as_str())
        })
        .collect();
    images.truncate(MAX_SIMILAR_IMAGES);

    // 디코딩이 대부분의 시간이라 스레드로 나눈다 (UI 보호를 위해 최대 4개)
    let workers = std::thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(2)
        .min(4);
    let chunk_size = images.len().div_ceil(workers).max(1);
    let hashes: Vec<Option<ImageHash>> = std::thread::scope(|scope| {
        let handles: Vec<_> = images
            .chunks(chunk_size)
            .map(|chunk| {
                scope.spawn(move || chunk.iter().map(|f| image_dhash(&f.path)).collect::<Vec<_>>())
            })
            .collect();
        handles
            .into_iter()
            .flat_map(|h| h.join().unwrap_or_default())
            .collect()
    });
    if hashes.len() != images.len() {
        return Err("유사 이미지 해시 계산에 실패했습니다".to_string());
    }

    // union-find로 거리 이내 이미지를 한 그룹으로 묶는다
    let mut parent: Vec<usize> = (0..images.len()).collect();
    fn find(parent: &mut [usize], mut i: usize) -> usize {
        while parent[i] != i {
            parent[i] = parent[parent[i]];
            i = parent[i];
        }
        i
    }
    for i in 0..images.len() {
        let Some(a) = hashes[i] else { continue };
        for j in (i + 1)..images.len() {
            let Some(b) = hashes[j] else { continue };
            if hash_distance(&a, &b) <= SIMILAR_HASH_DISTANCE {
                let (ri, rj) = (find(&mut parent, i), find(&mut parent, j));
                if ri != rj {
                    parent[rj] = ri;
                }
            }
        }
    }

    let mut by_root: std::collections::HashMap<usize, Vec<FileEntry>> =
        std::collections::HashMap::new();
    for (i, file) in images.into_iter().enumerate() {
        if hashes[i].is_none() {
            continue;
        }
        let root_index = find(&mut parent, i);
        by_root.entry(root_index).or_default().push(file);
    }

    let mut groups: Vec<DuplicateGroup> = by_root
        .into_values()
        .filter(|files| files.len() >= 2)
        .map(|mut files| {
            // 큰 파일(대개 원본)을 앞에 둔다
            files.sort_by(|a, b| b.size.cmp(&a.size).then_with(|| a.path.cmp(&b.path)));
            let size = files.first().map(|f| f.size).unwrap_or(0);
            DuplicateGroup { size, files }
        })
        .collect();
    groups.sort_by(|a, b| {
        b.files
            .len()
            .cmp(&a.files.len())
            .then_with(|| b.size.cmp(&a.size))
    });
    groups.truncate(MAX_DUPLICATE_GROUPS);

    Ok(groups)
}

#[cfg(test)]
mod similar_image_tests {
    use super::*;

    #[test]
    fn groups_resized_copies_and_ignores_different_images() {
        let root = std::env::temp_dir().join(format!("qf_similar_{}", std::process::id()));
        std::fs::remove_dir_all(&root).ok();
        std::fs::create_dir_all(root.join("sub")).unwrap();

        // 좌→우 대각 무늬와, 전혀 다른 체커 무늬
        let stripes = image::RgbImage::from_fn(256, 256, |x, y| {
            let v = (((x + y * 2) / 16) % 7 * 36) as u8;
            image::Rgb([v, 255 - v, v / 2])
        });
        let checker = image::RgbImage::from_fn(256, 256, |x, y| {
            let v = if ((x / 40) + (y / 24)) % 2 == 0 { 230 } else { 20 };
            image::Rgb([v, v, v])
        });
        stripes.save(root.join("a.png")).unwrap();
        image::imageops::resize(&stripes, 96, 96, image::imageops::FilterType::Triangle)
            .save(root.join("sub/a_small.jpg"))
            .unwrap();
        checker.save(root.join("b.png")).unwrap();
        // 단색은 해시가 비어 그룹에 끼지 않는다
        image::RgbImage::from_pixel(64, 64, image::Rgb([9, 9, 9]))
            .save(root.join("flat1.png"))
            .unwrap();
        image::RgbImage::from_pixel(32, 32, image::Rgb([200, 200, 200]))
            .save(root.join("flat2.png"))
            .unwrap();

        let groups = find_similar_images_blocking(&root.to_string_lossy()).unwrap();
        assert_eq!(groups.len(), 1);
        let names: Vec<&str> = groups[0].files.iter().map(|f| f.name.as_str()).collect();
        assert_eq!(names.len(), 2);
        assert!(names.contains(&"a.png") && names.contains(&"a_small.jpg"));
        std::fs::remove_dir_all(root).ok();
    }
}
