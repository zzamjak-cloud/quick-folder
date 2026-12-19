# FileCard

## 역할
파일 탐색기의 개별 파일·폴더 카드 컴포넌트. lazy 썸네일 로딩과 인라인 이름변경을 담당한다.

## 위치
`components/FileExplorer/FileCard.tsx`

## 주요 기능
- `IntersectionObserver`로 뷰포트 진입 시 썸네일 요청 (lazy loading)
- 인라인 이름변경: F2 또는 이름 영역 클릭 후 클릭
- 선택 상태 시각화 (테두리, 배경색)
- 파일 타입별 아이콘 폴백 (썸네일 없을 때)
- 네이티브 파일 아이콘: `useNativeIcon(path)`

## 썸네일 로딩 흐름
```
IntersectionObserver 진입
  → thumbnailCache.getThumb(path, size)  ← 메모리 캐시 조회
  → 캐시 미스: queuedInvokeLow('get_file_thumbnail', {path, size})
  → 응답: thumbnailCache.setThumb(path, size, dataUrl)
  → img src 업데이트
```

## 인라인 이름변경
`useRenameInput` 훅에서 상태·핸들러 제공:
- 활성화: `F2` 또는 `renameInput.startRename(path, currentName)`
- 확정: `Enter` 또는 포커스 아웃 → `tauriCommands.renameItem({ oldPath, newName })`
- 취소: `Escape`

## 지원 파일 타입별 썸네일 Rust 명령
| FileType | 명령 |
|----------|------|
| `image` | `get_file_thumbnail` |
| `video` | `get_video_thumbnail` |
| PSD 파일 | `get_psd_thumbnail` |
| 기타 | `get_file_icon` (네이티브 아이콘) |

## Git 상태 배지
- `GitStatusDot`이 `utils/gitStatusStore.ts`를 직접 구독한다(카드 props로 내리지 않음 — memo 무효화 방지). 그리드 카드·리스트·상세 행에 같은 컴포넌트를 쓴다.
- 스토어는 `hooks/useGitStatusLoader.ts`가 채운다: 목록(`entries`) 변경 후 400ms, 그리고 창 포커스 복귀 시(커밋·스테이징은 목록을 바꾸지 않음).
- Rust `system_ops/git_status.rs`는 시스템 `git` CLI를 호출한다(`GIT_OPTIONAL_LOCKS=0`으로 index.lock 경합 방지). git이 없거나 저장소가 아니거나 클라우드 경로면 `None`.
- 하위 경로의 변경은 폴더에 `modified`로 올린다. 이름은 NFC로 맞춰 비교한다(macOS 목록은 NFD).
- 브랜치 이름은 하단 `StatusBar`가 `useGitBranch(currentPath)`로 표시한다(탐색 바는 좁은 창에서 경로 표시줄과 겹쳐서 옮김).

## 주의사항
- 썸네일은 **`queuedInvokeLow`** 사용 필수 — 일반 `invoke`로 바꾸면 폴더 전환 시 이전 요청이 취소되지 않고 UI가 오염됨.
- 폴더 이동 시 `cancelAllQueued()` 호출로 대기 요청 일괄 취소 (FileExplorer/index.tsx).

## 관련 위키
- [../preview/thumbnails.md](../preview/thumbnails.md)
