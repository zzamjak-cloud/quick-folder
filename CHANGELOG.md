# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.27.93] - 2026-12-21

### Changed
- 설정에서 허용 폴더를 추가·제거하면 이미 실행 중인 AI 에이전트의 MCP 서버에도 재시작 없이 바로 반영된다 (우클릭 요청으로 띄운 서버는 그 폴더 하나로 고정 유지)

### Fixed
- 한글 이름이 든 폴더를 허용 폴더로 추가해도 우클릭 메뉴에 "AI Agent 요청하기"가 뜨지 않던 문제 (NFC·NFD 비교 불일치)

## [1.27.92] - 2026-12-20

### Added
- Git 저장소 폴더에서 파일·폴더에 변경 상태 점 표시(수정 주황, 추가 초록, 미추적 파랑, 충돌 빨강), 하단 상태 표시줄에 현재 브랜치 표시
- 게임 텍스처 포맷 TGA·TIFF·EXR·HDR·QOI 썸네일과 미리보기
- glTF(.glb/.gltf) 3D 모델 미리보기
- 중복 파일 찾기에 "유사 이미지" 모드 — 크기·포맷이 달라도 비슷한 그림을 묶어 보여준다
- 폴더 용량 확인 창에 용량 상위 항목 트리맵
- Windows: Excel(xlsx/xls/xlsm/xlsb/ods)·Word(docx) 문서 미리보기 — 시트 탭과 표, 본문 텍스트

### Changed
- PNG 압축 결과를 oxipng로 한 번 더 무손실 최적화해 용량을 더 줄인다

## [1.27.91] - 2026-12-08

### Added
- macOS: 파일을 드래그하다 다른 앱 창 위에 잠시 머물면 그 앱이 앞으로 올라온다
- macOS: 드롭을 거부하는 대상(Dock 아이콘 등)에 파일을 놓아도 그 앱으로 파일이 열린다 — 다른 앱 창 위, 또는 Dock 아이콘 위에서 기다려 앞으로 올라온 앱. Finder 드롭은 기존처럼 복사

### Fixed
- PDF 미리보기에서 글꼴이 들어 있지 않은 한글 PDF(도시가스 고지서 등)의 텍스트가 표시되지 않던 문제 — pdf.js CMap·표준 폰트 데이터 번들
- PDF 미리보기가 Retina 화면에서 흐리던 문제, 확대 시 왼쪽이 잘려 스크롤되지 않던 문제
- MCP 허용 폴더를 추가해도 에이전트가 접근하지 못하던 문제 — 폴더를 바꾸면 이미 등록된 클라이언트 설정에 바로 반영하고, 설정 파일과 다르면 "허용 폴더 불일치 — 갱신"을 표시

### Changed
- PDF 미리보기가 화면 전체를 덮지 않는 창 형태로 바뀌고, 우하단 모서리로 크기를 조절할 수 있다

## [1.27.90] - 2026-11-13

### Added
- 단일 파일 우클릭 → "AI Agent 요청하기" 지원 — 파일이 든 폴더를 작업 폴더로 잡고, 요청에 대상 파일 이름을 함께 전달한다. 요청 창의 안내 문구도 파일 기준으로 바뀐다

## [1.27.89] - 2026-11-13

### Changed
- Ctrl+Alt+O(macOS: Cmd+Option+O)로 이미지 파일을 열 때 Photoshop 대신 PhotoCAT으로 열리도록 변경 (`.blend` 는 기존대로 Blender)

## [1.27.88] - 2026-10-20

### Fixed
- macOS 릴리스 빌드 실패 수정 — evermeet.cx 가 FFmpeg 고정 다운로드 주소(`getrelease`)를 폐지(410 Gone)해, 정보 API 에서 실제 파일 주소를 읽어 받도록 변경 (릴리스 번들·앱 런타임 다운로드 폴백 모두)
- 1.27.87 의 배경 제거 AI 모드가 macOS(Apple Silicon)에도 포함됨 (1.27.87 은 Windows 만 배포)

## [1.27.87] - 2026-10-20

### Added
- 배경 제거에 AI 모드 추가 — 사진·복잡한 배경에서도 피사체만 분리 (색상 기반 / AI 토글)
  - 모델 3종: 일반(ISNet), 일러스트(ISNet Anime), 고품질(BiRefNet). 모두 상업 사용 가능한 라이선스
  - ONNX Runtime·모델은 앱에 포함하지 않고 처음 사용할 때 공식 배포처에서 내려받아 sha256 으로 검증
  - 색 번짐 제거·경계 정밀화·잔여 반투명 제거·경계 선명도 보정, 추론 결과 캐시로 슬라이더 즉시 반영
  - MCP `qf_image_batch` / CLI `qf image remove-bg-ai` 에 `remove_bg_ai` 연산 추가 (모델은 앱에서 미리 내려받아야 함)
  - Intel Mac 은 ONNX Runtime 공식 배포본이 없어 지원하지 않음

## [1.27.86] - 2026-10-06

### Fixed
- macOS에서 Finder·Dock으로 실행 시 AI 에이전트 CLI(claude·codex·gemini)를 찾지 못해 폴더 우클릭 "AI Agent 요청하기" 메뉴가 나타나지 않던 문제 수정 (로그인 셸 PATH를 읽어 CLI 탐색·실행에 사용)

## [1.27.85] - 2026-10-06

### Fixed
- 새 폴더 이름을 기존 폴더명으로 바꿀 때 선택된 것처럼 보이는 유령 카드가 남던 문제 수정 (충돌 시 토스트만 띄우고 중단)

## [1.27.84] - 2026-10-05

### Fixed
- 이미지 파일 1개 선택 후 Ctrl+C 시 파일 참조와 함께 이미지 데이터(macOS: PNG/TIFF, Windows: CF_DIB/PNG)도 OS 클립보드에 등록해 이미지 편집기·메신저 등 다른 앱에 바로 붙여넣기 가능
- macOS 파일 클립보드 쓰기를 osascript 대신 NSPasteboard 네이티브 API로 처리 (실패 시 osascript 폴백)

## [1.27.83] - 2026-09-28

### Fixed
- 구글 드라이브 폴더에서 아직 내려받지 않은(클라우드 전용) 이미지의 썸네일이 뜨지 않고 스피너만 계속 돌던 문제 수정
  - 클라우드 파일 읽기가 일시적으로 실패해도 "썸네일 없음"으로 영구 기록하지 않고 다시 시도
  - 기존에 잘못 기록된 "썸네일 없음" 캐시를 업데이트 후 첫 실행 때 1회 정리
  - 썸네일이 없거나 끝내 실패한 이미지는 스피너 대신 파일 아이콘 표시

## [1.27.82] - 2026-09-23

### Added
- **폴더 우클릭 → AI Agent 요청하기** — 폴더를 우클릭해 AI 에이전트에게 자연어로 작업을 시킬 수 있다. 설정에서 MCP 연동을 등록해 둔 에이전트만 목록에 뜨고, 진행 상황이 앱 안에서 줄 단위로 흐른다. 중단 버튼과 창 닫기 모두 에이전트 프로세스를 정리한다
- 요청은 **우클릭한 폴더 안으로 제한된다** — 작업 폴더를 그 폴더로 두고 파일 도구를 그 안에 가두며, QuickFolder 도구에 넘기는 허용 범위도 그 폴더 하나로 좁힌다. 허용 폴더 밖이면 메뉴 자체가 뜨지 않는다
- 지원 에이전트: **Claude Code · Codex CLI · Gemini CLI**. Claude Desktop·Cursor는 창이 있는 앱이라 외부에서 요청을 넣을 수 없어 제외했다
- AI 에이전트가 쓸 수 있는 기능을 **8개에서 17개로 늘렸다** — 동영상(압축·구간 자르기·이어붙이기·GIF 변환), 노멀맵 등 머티리얼 맵 생성, 스프라이트 시트 묶기·분해, PDF 압축, 이미지 크기 조회, 폴더 용량, 한글(HWP) 본문 추출, 스마트 폴더 병합, 휴지통 복원

### Changed
- 폴더 병합·휴지통 복원도 기존 파괴적 기능과 같게 **확인 없이는 실행하지 않고 계획만 돌려준다**
- **Codex CLI는 폴더 제한을 보장하지 못한다.** 비대화형에서 QuickFolder 도구를 쓰려면 승인 자동화가 필요한데, 그 설정이 폴더 밖 작업 승인까지 함께 열어 버린다. 선택하면 경고와 동의 절차를 거치게 했다

### Fixed
- **에이전트가 동영상 기능을 쓸 때 앱에 이미 들어 있는 FFmpeg를 못 찾던 문제** — 설치 폴더 안에서 앱 본체와 위치가 달라 탐색이 빗나갔다. 번들을 그대로 쓰므로 추가 다운로드가 필요 없다
- **에이전트의 폴더 목록·파일 검색·중복 찾기가 통째로 실패하던 문제** — 응답 형식이 MCP 규격과 달라 AI 클라이언트가 결과를 거부했다

## [1.27.81] - 2026-09-22

### Fixed
- **Windows 업데이트 설치가 "Error opening file for writing" 으로 멈추던 문제** — AI 에이전트 연동(MCP)을 등록해 두면 `qf-mcp.exe` 가 에이전트 세션이 사는 동안 상주해 설치 파일을 잠근다. 설치·제거 직전에 정리하도록 했다. 에이전트는 다음 호출 때 서버를 새로 띄우므로 잃는 것이 없다

## [1.27.80] - 2026-09-22

### Added
- 픽셀화에 **원본 크기 유지** 옵션 — 이미지 크기는 그대로 두고 픽셀만 정리한다. AI로 생성한 이미지의 흐릿한 블록 경계를 정돈하는 용도
- 픽셀화 미리보기를 **휠로 확대하고 드래그로 옮길 수 있다**. 우측 상단 **맞춤**(전체 보기)·**100%**(1:1) 버튼으로 배율을 잡는다
- 픽셀화 **보기** 버튼 — 같은 미리보기를 전체화면에서 100%로 본다

### Changed
- **픽셀화 설정을 픽셀 크기 하나로 단순화했다** — 출력 크기를 따로 고르던 버튼을 없앴다. 두 값이 서로를 제약해 어느 쪽을 움직여야 원하는 결과가 나오는지 알기 어려웠다. 이제 출력 크기는 픽셀 크기에서 자동으로 정해지고, 결과 규격이 설정 옆에 표시된다
- 픽셀화 팝업을 화면에 맞춰 크게 키우고, **확대 미리보기와 실제 크기 패널을 하나로 합쳤다** — 둘로 나뉘어 각 패널이 좁다 보니 이미지가 잘리고 비율도 어긋나 보였다. 이제 큰 화면 하나에서 확대·축소·이동을 모두 한다
- **미리보기가 저장될 파일과 완전히 같은 이미지가 됐다.** 전에는 속도를 위해 300px로 줄인 뒤 픽셀화해서, 화면에 보이는 색과 저장 결과가 미묘하게 달랐다. 이제 저장과 같은 계산을 그대로 돌린다
- 미리보기가 **100% 배율로 시작한다** — 보이는 크기가 곧 저장될 크기다
- **픽셀화가 2~3배 빨라졌다** — 셀마다 해시맵을 새로 만들던 것, 경계 주사가 캐시를 놓치던 것, 팔레트 초기화가 센터를 매번 다시 훑던 것을 고쳤다. 결과 이미지는 이전과 완전히 동일하다
- 미리보기가 저장과 같은 전체 계산을 돌게 됐지만, 비용이 큰 단계(파일 디코딩·격자 분석)를 팝업이 열려 있는 동안만 임시 보관해 옵션 변경은 여전히 빠르다(2048×1536 기준 컬러 수 변경 48ms). 팝업을 닫으면 즉시 해제한다

### Fixed
- 픽셀화 미리보기가 가로로 찌그러지던 문제 — 이미지가 미리보기 영역보다 크면 가로만 영역 폭에 맞춰 잘려 들어가고 세로는 그대로 남았다
- MCP 수동 등록용 TOML 설정 조각(Codex CLI)이 Windows 경로에서 깨지던 문제 — 백슬래시가 이스케이프로 해석돼(`C:\Users` 의 `\U`) 붙여넣으면 파싱 오류가 났다. 설정 파일에 직접 쓸 때와 같은 경로로 생성하도록 바꿨다

## [1.27.79] - 2026-09-21

### Added
- **AI 에이전트 연동 (MCP)** — 설정 메뉴에서 버튼 하나로 등록하면 Claude·Codex 같은 AI 에이전트가 QuickFolder의 파일·이미지 기능을 직접 쓴다. "이 폴더 이미지 전부 픽셀화해줘" 같은 요청이 가능하다
  - 지원: Claude Code, Claude Desktop, Cursor, Gemini CLI, Codex CLI
  - 에이전트는 **등록 시 지정한 폴더 안에서만** 동작한다. 폴더를 하나도 고르지 않으면 등록되지 않는다
  - 파일 이동·삭제는 확인 절차를 거쳐야 실행되고, 삭제는 휴지통 경유만 지원한다
  - 다른 MCP 서버 설정은 건드리지 않으며, 변경 전 설정은 자동 백업된다
- 배치 처리 명령줄 도구 `qf` — 폴더 단위 이미지 일괄 처리, 중복 파일 탐색, 파일 검색 (릴리스 자산으로 함께 배포)

### Changed
- **픽셀화 결과가 선명해졌다** — 외곽선이 뿌옇게 뭉개지던 문제를 해결했다. 안티앨리어싱된 경계가 반투명인 채로 남아 있던 것이 원인이다 (기존 결과물의 외곽 블록 10.4%가 반투명이었다)
  - 셀 대표색을 중앙 영역의 최빈색으로 뽑고, 투명도를 이진화하며, 확대는 정수배로만 한다
  - 팔레트 생성 방식도 교체해 색이 뭉치거나 갈라지는 현상을 줄였다
  - 같은 설정이라도 이전 버전과 결과가 다르다. 처리 속도는 약 2.5배 빨라졌다
  - 출력 크기는 정수배로 내림된다 (예: 논리 16px에 100 요청 시 96px)

### Fixed
- 픽셀화를 같은 폴더에 두 번 실행하면 이전 결과물(`_pixel.png`)을 다시 픽셀화하던 문제

## [1.27.78] - 2026-09-13

### Fixed
- macOS `.app` 번들이 폴더로 취급되어 더블클릭 시 실행되지 않고 내부로 진입하던 문제 — Finder처럼 단일 실행 항목으로 표시하고, 앱별 아이콘도 각각 표시한다 (`.framework`, `.xcodeproj` 등 다른 번들도 동일)
- 압축 해제 시 유닉스 실행 권한이 사라져 해제한 앱·스크립트가 실행되지 않던 문제 (`'X.app' 응용 프로그램을 열 수 없습니다`)
- 압축 해제·복사에서 심볼릭 링크가 실제 파일로 펼쳐지거나, 다른 볼륨으로 이동할 때 링크가 통째로 누락되던 문제 — `.app` 번들이 깨지는 원인이었다
- ZIP으로 압축할 때 원본 실행 권한이 저장되지 않아 압축·해제를 거치면 실행 비트가 사라지던 문제

### Added
- `.7z`, `.rar`, `.tar.*` 우클릭 `압축 풀기` 지원 (기존에는 `.zip`만 가능했다)
- 번들 우클릭 메뉴에 `패키지 내용 보기` — 번들 내부를 탐색할 때 사용한다

## [1.27.77] - 2026-09-08

### Changed
- 좌측 사이드바 "+" 버튼으로 신규 섹션을 만들면 목록 **맨 위**에 추가된다 (기존에는 맨 아래에 추가되어 섹션이 많을 때 스크롤해야 확인 가능했다)

## [1.27.76] - 2026-09-04

### Fixed
- 앱을 실행하면 **창은 뜨는데 내용이 흰 화면으로 남던 문제** 자동 복구 추가 — WebView2 런타임 자동 업데이트와 앱 업데이트가 겹치는 시점에 `EBWebView` 프로필의 V8 code cache / HTTP cache가 무효 상태로 남으면 스크립트가 아예 실행되지 않았다. Rust 로그에는 아무 에러도 남지 않아 사용자가 원인을 알 수 없었고, 재설치해도 재현됐다. 이제 프론트엔드가 15초 안에 마운트되지 않으면 캐시 폴더만 정리한 뒤 1회 자동 재시작한다
  - 카테고리·탭·창 상태·테마가 저장된 `Local Storage`는 삭제 대상에서 제외된다
  - 캐시를 정리해도 흰 화면이면 재시작을 멈추고 이력만 남긴다(무한 재시작 방지)
  - 복구 이력은 `%LOCALAPPDATA%\com.quickfolder.widget\webview-recovery.log`에 기록된다

## [1.27.75] - 2026-09-03

### Added
- `.obj` 파일 앱 내 3D 미리보기 추가 — Space로 `.fbx`와 동일한 뷰어에서 열린다. `mtllib` 선언을 읽어 `.mtl` 머티리얼을 함께 로드하고, 법선(vn)이 없는 OBJ는 정점 법선을 계산해 검게 보이지 않도록 처리한다. 기존에는 macOS QuickLook에 의존해 Windows에서는 미리보기가 없었다
- `.fbx`, `.obj` 확장자 전용 썸네일 아이콘 추가

### Fixed
- `.fbx` 미리보기 진입 시 화면 전체가 크래시하던 문제 수정 — `vite.config.ts`의 `manualChunks`가 `three/src/renderers`를 별도 청크로 분리해 three 내부 순환 참조가 청크 사이클이 되면서, 프로덕션 빌드에서만 `Cannot access 'X' before initialization` TDZ 오류가 발생했다. three를 단일 `vendor-three` 청크로 통합했다
- 3D 모델 로드·초기화 실패 시 실제 오류 메시지를 함께 표시해 원인(미지원 FBX 버전, 파일 접근 실패 등)을 구분할 수 있게 개선

### Changed
- 마크다운 편집기에서 `"`, `'`, `(`, `[`, `{` 입력 시 자동으로 쌍을 닫고 선택 영역을 감싸던 동작 제거 — 편집을 방해했다
- 이미지 편집기 도구 순서를 사각형 → 원형 → 펜 → 지우개로 변경하고, 편집 모드 진입 시 기본 도구를 사각형으로 변경
- `.blend1`, `.blend2` 등 Blender 백업본 아이콘 투명도를 50%로 낮춰 같은 폴더의 원본 `.blend`이 잘 보이도록 개선
- `.fbx` 전용이던 3D 미리보기 컴포넌트를 `.fbx`/`.obj` 공용 `ModelPreviewModal`/`ModelPreviewScene`으로 정리

## [1.27.74] - 2026-09-03

### Added
- `.blend` 파일을 선택하고 Ctrl+Alt+O(macOS: Cmd+Option+O)를 누르면 Blender로 열리도록 추가 — 기존 이미지 파일의 Photoshop 열기와 동일한 단축키를 확장자에 따라 분기한다. `.blend1`/`.blend2` 백업 파일도 지원하며, 이미지와 `.blend`를 함께 선택하면 각각 Photoshop·Blender로 열린다
- Windows Blender 탐색 4단계 폴백 — 레지스트리(`blendfile\shell\open\command`) → `Program Files\Blender Foundation` 및 Steam 경로 → `PATH` 환경변수 → `.blend` 기본 연결 프로그램 셸 실행. Microsoft Store 설치본이나 포터블 설치처럼 실행 파일 경로를 노출하지 않는 환경도 열린다
- macOS는 `/Applications`의 `Blender*` 앱 중 최신 버전을 찾아 실행

## [1.27.73] - 2026-08-30

### Fixed
- 대소문자만 바꾸는 이름 변경(`vehicles` → `Vehicles`)이 "동일한 이름의 파일이 존재합니다." 에러로 막히던 문제 수정 — macOS APFS·Windows NTFS는 대소문자를 구분하지 않아 중복 검사가 자기 자신을 찾아냈다. 실제로 같은 파일을 가리키는 경우에만 변경을 허용한다

## [1.27.72] - 2026-08-29

### Added
- 파일 확장자별 전용 SVG 아이콘 13종 적용 — Python, JavaScript, C#, HTML, JSON, TOML, PowerShell, Markdown, TXT, BAT, BIN, DB, Unity. OS 셸 아이콘·설치된 앱과 무관하게 항상 동일하게 표시된다
  - 적용 확장자: `py`/`pyw`/`pyi`, `js`/`mjs`/`cjs`/`jsx`, `cs`, `html`/`htm`, `json`, `toml`, `md`/`markdown`/`mdx`, `txt`/`text`/`sh`, `bat`/`cmd`, `ps1`/`psm1`/`psd1`, `bin`, `db`/`sqlite`/`sqlite3`/`sql`, `unitypackage`/`unity`

### Changed
- `.unitypackage` 아이콘을 기존 단순 큐브 라인 아이콘에서 Unity 공식 로고로 교체

## [1.27.71] - 2026-08-28

### Fixed
- `.svg` 파일 썸네일 자리에 로딩 스피너가 무한히 도는 문제 수정 — 1.27.70 이전 빌드가 캐시한 '썸네일 없음' 값(localStorage 영속)을 먼저 읽어 SVG 처리 분기에 도달하지 못했다. 캐시 조회보다 먼저 분기하도록 바꿔 기존 캐시를 자동으로 덮어쓰며, 렌더 실패 시에도 스피너 대신 아이콘으로 표시된다

## [1.27.70] - 2026-08-28

### Added
- `.blend` 파일에 Blender 공식 로고 아이콘 적용 — Blender 설치 여부·OS 셸 아이콘과 무관하게 항상 동일하게 표시. `.blend1`·`.blend2` 등 백업본도 동일 아이콘 사용

### Fixed
- `.svg` 파일 썸네일이 표시되지 않던 문제 수정 — Rust 이미지 디코더가 SVG를 지원하지 않아 썸네일 생성이 항상 실패했다. WebView가 직접 렌더할 수 있으므로 원본을 asset URL로 표시하도록 변경(그리드·컬럼 뷰·중복 파일 모달). 존재하지 않는 PNG 캐시 경로 추측과 불필요한 배치 썸네일 요청도 함께 제거

## [1.27.69] - 2026-08-23

### Changed
- 프로젝트 라이선스 표기를 GNU General Public License v3.0 only (GPL-3.0-only)로 변경
- README, npm/Cargo/Tauri 메타데이터, 배포 번들 라이선스 파일 경로에 저작권자와 GPLv3 조건을 명확히 반영

## [1.27.68] - 2026-08-18

### Fixed
- 마우스 측면 버튼(뒤로/앞으로) 내비게이션이 동작하지 않던 문제 수정 — 퍼지검색의 hidden IME input이 항상 포커스를 유지해 보조 버튼 핸들러가 무시되던 것을 키보드 단축키와 동일하게 예외 처리
- 우클릭 동영상 압축 메뉴의 `handleCompressVideo` 타입 시그니처에 크기 옵션(`scalePercent`) 누락으로 발생하던 타입 오류 3건 수정

## [1.27.67] - 2026-08-15

### Fixed
- 파일명 변경 시 썸네일이 사라지고 다시 로딩되던 문제 수정 — 디스크·메모리 썸네일 캐시를 삭제 대신 새 경로 키로 이관해 기존 썸네일을 그대로 유지
- 파일명 변경 중 앱 전체가 먹통(무반응)이 되던 문제 수정 — `rename_item`의 spawn_blocking 누락(tokio 워커 고갈)과 썸네일 캐시 무효화의 메인 스레드 실행을 비동기로 전환
- 이름 변경 등 파일 작업 후 같은 폴더의 다른 썸네일들까지 일제히 로딩 스피너로 되돌아가던 문제 수정 — 자기 패널 중복 재로딩 차단 및 같은 경로 재로딩 시 썸네일 요청 취소 제거
- 화면 오른쪽 끝 파일의 우클릭 하위 메뉴(동영상 압축 등)가 화면 밖으로 잘리던 문제 수정 — 공간 부족 시 왼쪽으로 플립·위로 이동

### Changed
- 파일 identity에서 ctime 제외 — 이름 변경·클라우드 동기화 노이즈로 인한 불필요한 썸네일 재생성 제거 (업데이트 후 최초 1회 썸네일 재생성됨)
- 동영상 압축·FFmpeg 다운로드·ZIP 압축/해제 등 장시간 작업을 UI 조작용 요청 큐에서 분리해 작업 중에도 파일 조작이 막히지 않도록 개선
- 요청 큐에 장시간 대기/실행 경고 로그 추가 (먹통 재발 시 원인 커맨드 추적용)

## [1.27.66] - 2026-08-11

### Fixed
- 동영상 압축 메뉴와 화질 하위 메뉴 라벨이 표시되지 않던 문제 수정 (v1.27.65 회귀)

## [1.27.65] - 2026-08-11

### Added
- 동영상 우클릭 압축 메뉴에 크기 드롭다운 추가 (원본 100% / 75% / 50% / 25%) — 크기 선택 후 화질을 클릭하면 함께 적용

### Changed
- 동영상 압축 속도 개선: 하드웨어 디코딩 사용 (macOS VideoToolbox, Windows D3D11VA), 미지원 환경은 소프트웨어 디코드로 자동 재시도
- macOS 번들 FFmpeg를 arm64 네이티브 + x86_64 universal로 변경 — Apple Silicon에서 Rosetta 에뮬레이션 없이 동작해 압축이 빨라짐

### Fixed
- 동영상 압축 하위 메뉴가 표시 언어와 무관하게 항상 한국어로 나오던 문제 수정

## [1.27.64] - 2026-08-11

### Added
- 표시 언어 9종 추가: 일본어·중국어 간체/번체·스페인어·프랑스어·독일어·러시아어·포르투갈어·이탈리아어
- 동영상 편집에 크기 축소·배속 내보내기 옵션 추가
- GIF 변환 시 아웃라인 옵션 추가
- macOS 원라인 설치 스크립트(`install.sh`) 및 릴리스 페이지 무서명 설치 안내 추가

### Changed
- PDF 압축을 Ghostscript 의존 없이 Rust 자체 구현으로 전환 (외부 도구 다운로드 불필요)
- mp4 인코딩을 인코더 폴백 체인(OS 인코더 → libx264 → mpeg4)으로 전환해 환경별 실패 감소
- FFmpeg를 앱 리소스로 번들해 최초 사용 시 다운로드 대기 제거
- 업데이트 팝업의 릴리즈 노트 링크를 CHANGELOG로 변경
- 최초 설치 시 예시 기본 카테고리 없이 빈 상태로 시작

### Fixed
- 구글 드라이브 즐겨찾기·썸네일이 표시 언어 변경 후 깨지던 문제 자가 치유 (NFD 정규화 포함)
- 구글 드라이브 썸네일 스피너 고착 및 원격 수정 미반영 문제 수정
- 클라우드 썸네일 stale 캐시 및 PSD 형제 이미지 썸네일 공유 오동작 수정
- 트레이 drag-out 드롭 대상 판정을 드롭 좌표 기준으로 수정

## [1.27.63] - 2026-08-11

### Added
- 맵메이커에 "타일링 텍스처 (경계 이어짐)" 옵션 추가 (기본 켜짐) — 노멀·파랄락스·스펙큘러·오클루전 맵 경계를 wrap 샘플링으로 생성

### Fixed
- 노멀맵 생성 시 텍스처 외곽 가장자리가 평면 노멀 단색(1px 라인)으로 처리되어 타일링이 깨지던 문제 수정
- 배경 제거 모달에서 미리보기 실패 시 파라미터명이 i18n `t` 함수를 가려 오류 메시지가 표시되지 않던 문제 수정

## [1.27.58] - 2026-07-11

### Changed
- 사이드바 바로가기 삭제 확인을 OS 알림 팝업 대신 메뉴 내 `Delete Confirm` 2단계 클릭 방식으로 변경

### Fixed
- 테마 색상·사이드바 확대·마크다운 에디터·퍼지 검색 상태 표시의 영어 언어 대응 누락 수정
- 이미지 편집 크롭 드래그가 우측 하단 크기 고정 UI 위에서 끊기던 문제 수정
- 오래된 절대 텍스처 경로를 가진 FBX 파일 미리보기가 실패하던 문제 수정

## [1.27.57] - 2026-07-09

### Fixed
- 탐색기에서 `Shift + Arrow` 선택 확장이 anchor를 유지하지 못하고 단일 선택 이동처럼 동작하던 문제 수정
- 내부 파일 drag 중 탭/경로 변경 또는 탐색기 unmount가 발생하면 drag ghost 썸네일과 선택 억제 상태가 화면에 남던 문제 수정

## [1.27.56] - 2026-07-09

### Fixed
- GIF 변환 시 원본 해상도를 유지하도록 수정

## [1.27.55] - 2026-07-09

### Added
- 동영상 GIF 변환 기능 추가

## [1.27.54] - 2026-07-08

### Fixed
- 동영상 편집 팝업의 선택 구간 내보내기/삭제가 keyframe 복사 대신 timestamp를 재설정하는 재인코딩 경로를 사용하도록 수정
- 개발 빌드에서 0바이트 FFmpeg sidecar가 있을 때 설치 앱의 정상 FFmpeg를 fallback으로 찾도록 수정
- 동영상 내보내기 progress 전송을 제한하고 WebView 채널 실패 시 중단해 WebView2 오류 로그가 반복되는 문제 완화

## [1.27.53] - 2026-07-07

### Fixed
- 이미지 편집 모드 진입 후 프리뷰 이미지와 Rect 편집 overlay 위치가 어긋나던 문제 수정
- 사각형 드래그가 캔버스 밖으로 이어질 때 이미지 경계까지 그려지지 않고 중간에 끊기던 문제 수정

## [1.27.52] - 2026-07-05

### Fixed
- 폴더 이름 변경 직후 네이티브 아이콘 요청 race로 폴더가 흰 파일 아이콘처럼 표시되던 문제 수정

## [1.27.48] - 2026-06-26

### Added
- 사이드바 카테고리 인라인 설정 팝업 — 설정(⚙) 버튼 하나로 제목 변경, 색상 프리셋·사용자 지정(컬러 피커/hex) 선택, 폴더 추가, 카테고리 삭제를 즉시 처리 (모달 대체)
- 사이드바 바로가기 Ctrl/⌘ + 클릭으로 새 탭에서 열기

### Fixed
- 퍼지 검색 한글 입력 매칭 이슈 수정
- 우클릭 컨텍스트 메뉴를 `#qf-root` 포털로 렌더해 사이드바 줌 래퍼(transform 조상)에 잘려 표시되던 문제 수정 (테마 CSS 변수는 상속 유지)

### Changed
- 컨텍스트 메뉴 항목에 `labelColor` 지원 — 삭제 등 위험 동작을 색상으로 구분 표시

## [1.27.46] - 2026-06-23

### Fixed
- PSD/PSB 스페이스바 미리보기가 작은 썸네일로 표시되던 문제 수정 — 그리드(≤320px)는 임베드 썸네일을 유지하고, 미리보기·컬럼뷰는 전체 합성 후 다운스케일해 선명하게 표시

### Changed
- PSD 미리보기를 원본 해상도 대신 2048px로 캡 — 4000px+ 원본 풀렌더 낭비를 줄여 미리보기 표시 속도 개선
- 로컬 썸네일 디스크 캐시 키 `thumbnail-v4`로 갱신(작게 캐시된 미리보기 자동 무효화, 업데이트 시 자동 재생성)

## [1.27.45] - 2026-06-23

### Fixed
- Windows 빌드 실패 수정: `tool_ops/fonttools/python.rs`의 registry 상수 import 경로 오류(`super::super::constants` → `crate::modules::constants`)로 Windows 컴파일이 깨지던 문제 (v1.27.44는 macOS만 발행됨)

## [1.27.44] - 2026-06-23

### Added
- PSD/PSB 임베드 썸네일(8BIM 1036) 부분 읽기 추출 — 용량·미다운로드(dataless) 무관하게 비율 보존 표시
- 클라우드 썸네일 in-flight dedup으로 prewarm·카드 중복 다운로드 제거
- prewarm 배치 결과를 메모리 캐시에 주입해 가시 카드를 IPC 없이 즉시 표시

### Changed
- `.psb`를 이미지로 분류해 썸네일 생성 경로에 포함
- 클라우드 이미지·영상 썸네일을 비율 보존(디코딩/네이티브 추출) 우선으로 전환하고 정사각으로 잘리는 QuickLook 제거
- 저우선 썸네일 동시성 레인 분리(24)·배치 병렬(12), file ID 조회를 getxattr 시스템콜로 전환
- 대용량 클라우드 이미지 디코딩에 메모리 가드(heavy-op 퍼밋) 적용
- 드라이브 썸네일 캐시 세대 v5로 갱신(잘린/스킵 캐시 무효화)

### Fixed
- 저우선 큐 오버플로우로 화면 상단(가시) 썸네일 요청이 누락되던 문제 수정
- 이미지 크기 조회를 썸네일 표시 이후로 지연해 초기 큐 경쟁 완화

## [1.27.43] - 2026-06-19

### Changed
- Diff Viewer의 markdown 비교에서 formatter용 빈 줄, escaped punctuation, 목록 marker 및 spacing 차이를 canonical 표시 줄로 정규화
- 비교 가능한 파일 2개 선택 후 `Space` 입력 시 즉시 Diff Viewer를 열도록 단축키 동작 정리

### Fixed
- markdown 파일 비교 시 실제 변경 블록 아래 대부분이 변경 배경으로 표시되던 문제 수정
- fenced code block 내부 markdown 목록 기호는 formatter 정규화 대상에서 제외해 exact line 비교 유지

## [1.27.42] - 2026-06-18

### Added
- 접힌 사이드바에 최근항목, Macintosh HD/내 PC, 데스크탑, 다운로드, 세션 약어 버튼을 표시하는 압축 레일 추가
- `Ctrl+L`로 좌우 분할, 상하 분할, 분할 해제를 순환하는 전역 단축키 추가

### Changed
- 분할 화면 진입 시 현재 활성 탭을 보조 패널에 복제하고, 분할 해제 시 활성 패널 경로를 단일 화면에 유지
- 분할 화면에서 마지막 탭을 닫으면 빈 패널을 남기지 않고 즉시 단일 화면으로 복귀
- 열린 폴더가 rename/delete 될 때 탭 제목, 경로, 히스토리, 활성 탭 이동을 실제 파일 시스템 변경과 동기화
- 도움말과 위키에 접힌 사이드바, 분할 전환, 마지막 탭 닫기, 탭 동기화 규칙 반영

## [1.27.41] - 2026-06-16

### Fixed
- Windows에서 파일 선택 후 `Delete` 키가 hidden 퍼지 검색 input에 의해 차단되어 삭제가 실행되지 않던 문제 수정

## [1.27.40] - 2026-06-14

### Added
- 빈 공간 우클릭에서도 현재 폴더 기준 터미널 열기와 터미널 프리셋 실행 지원
- 터미널 프리셋 메뉴에 수정/삭제 아이콘 추가

### Changed
- 터미널 프리셋 실행 확인 팝업을 제거하고 클릭 즉시 실행하도록 변경

## [1.27.39] - 2026-06-14

### Fixed
- 빠른 파일 검색 입력 중에도 Space 미리보기 전역 단축키가 동작하도록 수정
- 퍼지 검색에서 한글 IME 조합 중 입력값이 즉시 반영되지 않던 문제 수정

## [1.27.38] - 2026-06-13

### Fixed
- 개발 빌드에서 `MetadataExt::dev()` trait import 누락으로 Rust 컴파일이 실패하던 문제 수정
- ZIP 더블클릭 중 내부 드래그 고스트가 남는 문제 수정 — 더블클릭 시 드래그 세션을 취소하고 blur/contextmenu/visibility 변경 시 cleanup 보강

## [1.27.37] - 2026-06-10

### Fixed
- 폴더명이 공백·점으로 끝나는 ZIP(예: Notion 내보내기) 압축 해제 시 Windows에서 일부 파일만 풀리고 나머지가 실패하던 문제 수정 — 경로 컴포넌트 끝의 공백·점 제거, Windows 금지문자·예약어 치환
- ZIP 해제 중 한 항목이 실패해도 전체가 중단되지 않고 나머지를 계속 해제하도록 변경 — 부분 실패 시 토스트에 실패 개수 표시

## [1.27.36] - 2026-06-10

### Added
- 긴 경로와 URL 인코딩된 UTF-8 파일명을 포함한 ZIP 압축 해제를 보강
- ZIP 압축 해제 중 파일 카드 pending 표시, 폴더 용량 정보 팝업, 그리드 Ctrl+마우스 휠 썸네일 확대/축소 추가

### Fixed
- 사이드바 즐겨찾기 항목의 더보기 버튼 영역 때문에 폴더명이 불필요하게 클리핑되던 문제 수정

## [1.27.35] - 2026-06-08

### Changed
- 시트 패킹 진입 시 셀 크기 기본값을 선택 목록 첫 번째 이미지 규격으로 자동 설정

## [1.27.34] - 2026-06-05

### Changed
- Windows에서 `.tsx`, `.css`, `.plist`, `.rs` 및 연결 프로그램 없는 흐릿한 문서 아이콘을 `.md`/`.json`과 동일한 `.txt` 문서 아이콘으로 통일

### Fixed
- 시트 패킹 셀 크기 수동 입력 시 값이 즉시 덮어씌워지던 문제 수정 — 드래프트 입력 + **적용** 버튼으로 미리보기 갱신 시점 분리, 최소 셀 크기 1px 지원

## [1.27.33] - 2026-06-05

### Added
- 이미지 썸네일 로딩 전 Lucide 파일 아이콘 대신 점선 placeholder와 회전 로딩 표시를 적용해 초기 로딩 상태를 명확하게 표시

### Changed
- 마크다운 미리보기와 편집 화면의 제목·문법 색상을 테마 기반 공통 컬러로 통일해 라이트 테마 가독성 개선
- 코드·텍스트 기반 문서 아이콘을 Windows/macOS OS 네이티브 문서 스타일에 맞추고, 라이트 테마에서만 파일 아이콘 shadow를 적용하도록 조정

### Fixed
- Windows 네이티브 아이콘 추출 시 확장자 기반 Shell 아이콘 조회와 투명 여백 crop을 적용해 코드 파일 아이콘 위치·크기 표시 불안정 문제 수정

## [1.27.32] - 2026-06-02

### Added
- **클라우드 파일 썸네일 OS 네이티브 생성**: 구글 드라이브 등 클라우드 경로의 이미지/동영상 썸네일을 macOS QuickLook(QLThumbnailGenerator) / Windows Shell 썸네일로 생성 — 파일 풀 다운로드 없이 제공자 서버 썸네일을 활용해 첫 진입 속도 약 20~50배 향상
- **디렉토리 목록 디스크 영속 캐시**: 앱 재시작 후에도 한번 방문한 폴더를 즉시 표시한 뒤 백그라운드에서 최신화 (구글 드라이브 콜드스타트 대응)
- **썸네일 백그라운드 프리워밍 + 폴더 프리페치**: 폴더 진입 직후 보이는 범위 썸네일을 미리 생성하고, 폴더 hover 시 목록을 선반입

### Changed
- 썸네일 전달을 base64 IPC에서 **asset 프로토콜(convertFileSrc) 직접 로드**로 전환 (메인스레드 부담·전송 용량 감소, WebView 캐시 활용)
- 전역 썸네일 인메모리 LRU 캐시 도입 — 폴더 재방문 시 IPC 없이 즉시 표시
- 썸네일 동시성 3→6으로 상향, 클라우드 썸네일은 CPU 퍼밋을 점유하지 않아 병렬도 향상
- 대용량 폴더에 content-visibility 렌더링 최적화 적용, 방문 폴더 메모리 캐시에 LRU 상한 적용

### Fixed
- 콜드 마운트 시 간헐 발생하던 무한 렌더 루프(Maximum update depth)와 Tauri 드래그 리스너 레이스(`listeners[eventId]`) 수정 — 임시 트레이 드래그 상태 콜백을 안정화하고 동일 값일 때 리렌더를 생략하도록 개선

## [1.27.30] - 2026-06-01

### Added
- **마우스 측면 버튼 내비게이션**: 마우스 좌측 보조 버튼 2개를 파일 탐색기 뒤로/앞으로 가기로 연결 — 뒤쪽 버튼(`button 3`) → 뒤로, 앞쪽 버튼(`button 4`) → 앞으로. 키보드 `Alt+←/→`와 동일한 탭 히스토리 기반 내비게이션이며, 분할 뷰에서는 포커스된 패널만 응답하고 이름변경·입력·마크다운 편집 중에는 무시

## [1.27.29] - 2026-05-29

### Fixed
- Windows에서 구글 드라이브 전용 우클릭 메뉴가 표시되지 않던 문제 수정
- Windows Google Drive 파일 ID 조회(DriveFS user.drive.id 스트림) 지원

## [1.27.28] - 2026-05-29

### Fixed
- 컬럼 뷰에서 F2·우클릭 이름 바꾸기가 동작하지 않던 문제 수정

## [1.27.27] - 2026-05-29

### Fixed
- 임시 트레이 종료 시 창 뎁스 복원 개선 (닫기/취소는 전면, OS 드래그로 비우면 배경 유지)
- 분할 화면에서 Temp 드롭존 표시 위치를 팝업 우측에 맞게 수정
- 우측 끝으로 드래그만 해도 트레이가 실행되던 문제 수정 (드롭 시에만 실행)

## [1.27.25] - 2026-05-28

### Fixed
- Windows 릴리스 빌드에서 Rust cache 복원 실패가 전체 릴리스를 중단하지 않도록 수정

## [1.27.24] - 2026-05-27

### Added
- 이미지 미리보기 팝업에 압축/크기조정 작업 화면 추가
- PNG/JPG 압축 결과 미리보기, 예상 용량, 스크롤 동기화 비교 추가
- PNG/JPG 크기조정 픽셀 입력 및 결과 미리보기 추가

### Changed
- 이미지 미리보기 팝업 헤더/툴바/푸터 레이아웃 정리
- GIF 미리보기 팝업은 GIF 압축만 노출하도록 버튼 범위 정리

## [1.27.23] - 2026-05-27

### Fixed
- 임시 트레이 사이드바 표시 텍스트 회전 제거, 상단에 "Temp"로 표시
- 임시 트레이 취소/X 클릭 후 파일 탐색기가 빈 상태로 표시되는 문제 수정 (FileExplorer unmount 방지)
- 임시 트레이 썸네일이 간헐적으로 유실되는 문제 수정 (전역 cancelAllQueued 영향 차단)

### Changed
- 드래그 고스트에서 외곽 박스 제거, 썸네일 이미지만 표시
- 다중 파일 드래그 시 개수 배지를 썸네일 우측 하단 내부에 표시

## [1.27.20] - 2026-05-25

### Fixed
- 동영상/GIF 압축용 FFmpeg 자동 다운로드를 사용자 데이터 폴더 캐시에 저장하도록 수정

## [1.27.19] - 2026-05-25

### Added
- GIF 압축/동영상 압축 다중 선택 일괄 처리 및 진행률 표시 추가
- GIF → MP4 변환 메뉴 추가

### Fixed
- GIF 압축 결과가 원본보다 커질 경우 출력 파일을 폐기하도록 처리

## [1.27.18] - 2026-05-18

### Added
- **내 PC / Macintosh HD 가상 루트 화면**: 사이드바에서 `내 PC`(Windows) 또는 `Macintosh HD`(macOS)를 별도 탭으로 열고, 루트 화면에서 시스템 항목을 탐색하도록 추가
- **시스템 루트 목록 커맨드**: Rust `list_system_roots` 커맨드 추가
  - Windows: 실제 드라이브(`C:`, `D:` 등) + `Google Drive - <이메일>` 폴더 감지
  - macOS: `사용자 폴더`, `응용 프로그램`, `라이브러리`, `시스템`
- **폰트 미리보기 프리셋 확장**: 일본어, 중국어(간체/번체), 스페인어 프리셋 추가

### Changed
- **사이드바 고정 항목 순서 변경**: `최근항목 → 내 PC(Macintosh HD) → 데스크탑 → 다운로드`
- **마크다운 에디터 자동 쌍 입력**: `\"`, `'`, `()`, `[]`, `{}` 입력 시 자동 닫힘 및 선택 영역 감싸기 지원

### Fixed
- **드라이브 루트 상위 이동 보정**: `C:\` 등 드라이브 루트에서 `Alt+↑` 시 가상 루트(내 PC)로 강제 이동되도록 수정
- **마크다운 클릭 커서 위치 안정화**: 모달 내부 마우스 다운 이벤트 전파 차단으로 클릭 편집 정확도 개선

## [1.27.17] - 2026-05-14

### Added
- **ZIP 압축 해제 후 폴더 자동 포커싱**: `Ctrl+Shift+Alt+Z` 또는 우클릭 → 「압축 풀기」 완료 시 새로 생성된 폴더로 자동 선택·스크롤 — 파일이 많아 폴더가 화면 밖에 만들어져도 위치 추적 가능
- **이미지 편집 헤더 「PNG 저장」 버튼**: 이미지 미리보기 편집 모드에서 헤더 우측에 녹색 「PNG 저장」 버튼 추가 — 좌측 툴바 저장 버튼은 그대로 유지(시각적 가시성 강화). 그려진 스트로크가 있을 때만 표시
- **도움말 모달 전면 보강**: 7개 탭(단축키 / 파일 탐색기 / 미리보기 & 편집 / 이미지 도구 / 미디어 & 압축 / 마크다운 / 사이드바)으로 확장, 모달 크기를 `max-w-4xl × 88vh`로 키워 신규 기능(분할 뷰, 컬럼 뷰, 드로잉/크롭, 배경 제거, 픽셀화, 시트 패커, Map Maker, 폰트 병합, ZIP·동영상·GIF·PDF 압축, 마크다운 자동 저장 등) 전체 사용법 수록

### Changed
- **복제 결과 스크롤 동작**: `Ctrl+D` 복제 후 결과 항목으로 스크롤 시 `behavior: 'smooth'` → `'auto'` — 진행 중 다른 effect가 끼어들어 포커싱이 풀리던 케이스 차단
- **「편집 종료」 버튼 톤 다운**: 이미지 편집 모달의 「편집 종료」 버튼을 surface 컬러로 변경 — 신규 녹색 「PNG 저장」이 시각적으로 부각되도록 위계 정리

### Fixed
- **TS 타입 에러**: `CodePreviewModal`의 `hljs.LanguageFn` 네임스페이스 참조를 `import type { LanguageFn } from 'highlight.js'`로 교체, `useFileOperations.handleLaigterMapsExport`의 `params` 타입을 `Record<string, unknown>` → `LaigterParamsUI`로 정정해 `MapMakerModal.onExport` 시그니처와 호환

## [1.27.16] - 2026-05-12

### Fixed
- **GitHub Actions 릴리스**: `merge-updater-json` 단계가 `latest.json`을 `src-tauri/target`에서만 찾아 실패하던 문제 수정 — `tauri-action` v0.5는 저장소 루트에 `latest.json`을 생성하므로 `./latest.json` 우선 후 `src-tauri/target` 폴백으로 조각 업로드

## [1.27.15] - 2026-05-12

### Added
- **마크다운 편집기**: 미저장일 때 **60초마다 자동 저장** — 구글 드라이브 등 동기화 환경에서 창을 오래 연 채 닫을 때만 저장하던 유실 위험 완화 (입력 중 잦은 저장 없이 렉 최소화)
- **`readTextFileWithTimeout`**: 텍스트 읽기 공통 타임아웃 유틸 — 마크다운 편집기·미리보기에서 동일 사용
- **`isTauri()`**: Vite 단독 브라우저(`npm run dev`)에서 `__TAURI_INTERNALS__` 미주입 시 Tauri API 호출 스킵

### Changed
- **마크다운 편집기**: 파일 로드 시 **4초 타임아웃** + `marked` 변환 전 **이중 `requestAnimationFrame`** 으로 UI 멈춤·클라우드 미동기 파일 대기 완화, 로드 실패 시 헤더에 오류 안내
- **자동 업데이트 SAC 안내**: Microsoft 상세 가이드 링크·버튼 제거, 설정 검색에 `[스마트 앱 제어]` 입력 후 끄기 안내로 단순화
- **복제·붙여넣기·OS 드롭 후 포커스**: `loadDirectory`와 경로 정규화 이슈를 고려해 복제 결과·붙여넣기 대상을 ref로 이어 선택·스크롤, OS 드롭 복사/이동 후에도 동일

### Fixed
- **Plain Vite 개발 서버**: `downloadDir`/`desktopDir`·창 상태·OS DnD·업데이트 체크 등에서 `invoke`/`metadata` undefined 오류 방지 (`isTauri` 가드)
## [1.27.14] - 2026-04-30

### Fixed
- **자동 업데이트(Windows)**: GitHub Actions 매트릭스(macOS·Windows)가 각각 전체 `latest.json`을 덮어써 한쪽 OS 항목만 남던 문제 수정 — 빌드 후 플랫폼별 조각을 아티팩트로 보관하고, 후속 job에서 `jq`로 `platforms`를 병합한 뒤 릴리스의 `latest.json`을 다시 업로드하도록 변경

## [1.27.13] - 2026-04-30

### Added
- **한글 HWP/HWPX 미리보기**: 스페이스 미리보기로 `.hwp`/`.hwpx` 본문 텍스트 표시 — Rust `extract_hwp_text` + [`hwarang`](https://crates.io/crates/hwarang) 추출, `HwpPreviewModal` 모달(기본 앱으로 열기·ESC/스페이스 닫기)

### Fixed
- **Windows 네이티브 파일/폴더 아이콘**: `SHGetImageList` 실패 시 `SHGetFileInfoW`(SHGFI_ICON·대형 아이콘) 폴백, Shell용 COM을 `CoInitializeEx`(STA)로 초기화 — 탐색기에서 시스템 아이콘이 안 나오던 환경 완화
- **폴더 아이콘이 전부 Lucide로 보이던 문제**: `useNativeIcon`/`useFolderIcon`에서 폴더를 단일 키 `__folder__`로 캐시하며 첫 실패 시 전역이 막히던 동작 수정 — **경로별 캐시**(`folder:${path}`), 실패 시 null을 캐시하지 않음

### Changed
- `highlight.js` 등 프론트 의존성 정리(`package-lock.json` 동기화)

## [1.27.12] - 2026-04-28

### Added
- **코드 편집기**: 코드 미리보기에서 「편집(E)」 버튼 / `E` 키로 편집 모드 진입 — 기존 구문 강조(highlight.js, vs2015 톤)를 유지한 채 textarea 위에 `<pre>` 오버레이를 합성한 라이브 에디터, `Ctrl+S` 저장
  - **검색·치환 UI**: 편집 모드에 「대체할 텍스트」 입력 필드 + "다음 변경"(순차 치환), "모두 변경"(일괄 치환) 추가
  - **즉시 시각적 피드백**: 검색어 입력 즉시 모든 매칭을 `<mark>`로 감싸 노란 배경 강조 (편집 모드 pre 오버레이)
  - **코드 파일 Enter 키**: 코드 확장자(.js/.ts/.py/.rs/.cs/.cpp 등) 파일에서 `Enter` 입력 시 기존 마크다운 텍스트 편집기 대신 신규 코드 편집기로 진입
- **마크다운 편집기 첫 라인 자동 포커스**: 편집기 진입 시 커서가 첫 라인 입력 가능 위치에 즉시 배치 (`autofocus: 'start'` + load 후 `focus('start')`)
- **F2 일괄 이름 변경 — 공통 prefix 자동 추출**: 다수 파일 선택 시 파일명 공통 prefix(예: `ScreenShot_260427_115`)를 「변경할 이름」 입력 필드 디폴트로 미리 채워줌
- **`E` 키 단축키 통합**: 이미지·코드·마크다운·JSON·동영상 미리보기 모달에서 `E` 키로 편집 모드 진입 (한글 IME 환경 안정 동작 — `e.code === 'KeyE'` + composition 가드)
- **.unitypackage 아이콘**: Unity3D 패키지 확장자에 큐브 형태 SVG 아이콘 + 흰색 라인 컬러 적용 (네이티브 아이콘 대체)

### Changed
- **마크다운 미리보기/편집기 컬러 통일**: vs2015 hljs 컨벤션 기준으로 H1~H6 노란색(`#dcdcaa`), strong 파랑(`#569cd6`), em 보라(`#c586c0`), code 주황(`#ce9178`), blockquote 녹색(`#6a9955`), 리스트 마커 노랑(`#d7ba7d`) 적용 — Preview 모드와 편집기 양쪽 동일
- 편집 가능 모달 버튼명을 「편집」 → 「편집(E)」로 통일 (이미지/코드/마크다운/JSON/동영상)
- **맞춤법 검사 비활성화**: 모든 텍스트/코드 편집기 입력 요소에 `spellCheck=false` + `autoCorrect=off` + `autoCapitalize=off` 적용 — 마크다운 편집기, 코드 편집기 textarea/검색 입력, JSON 편집 입력, 파일명 변경 입력(FileCard/FileGrid), 폰트 미리보기 입력

### Fixed
- **박스 드래그 stuck 버그**: 마우스 release 후에도 박스 선택이 유지되던 간헐적 이슈 해결 — `mousemove`에서 `e.buttons===0` 감지, `blur`/`visibilitychange`/`Escape`/`document mouseleave`에서도 강제 종료, 이중 시작 방지 가드 추가

## [1.27.11] - 2026-04-27

### Added
- **Map Maker 옵션 영구 저장**: 모달에서 설정한 모든 옵션을 localStorage(`quickfolder_mapmaker_settings`)에 자동 저장 → 다음번 모달 오픈 시 마지막 값으로 복원
  - 저장 대상: 맵 파라미터(범프 강도·블러·스펙큘러 등), 저장 대상 체크(노멀·파랄락스·스펙큘러·오클루전), 미리보기 설정(화면 맞춤/원본·픽셀화·픽셀 그리드·툰·앰비언트·노멀 회전·파랄락스·높이 스케일), 조명 설정(Light 1/2 위치·세기·산란·사용 여부), 활성 탭(조명/확산/노멀/스펙큘러/파랄락스/오클루전, Light 1/2 서브탭)
  - `loadMapMakerSettings()`/`saveMapMakerSettings()` 헬퍼로 안전한 머지(파싱 실패·구버전 데이터 시 기본값 폴백)

## [1.27.10] - 2026-04-27

### Fixed
- **Map Maker 미리보기 화면 맞춤**: 비-조명 탭에서 fit 모드가 동작하지 않고 원본 크기로만 보이던 문제 수정 (`max-w/h-full` → `h-full w-full object-contain`로 작은 텍스처도 패널 크기로 확대)
- **원본 크기 중앙 정렬**: actual 모드에서 좌상단 정렬되던 문제를 `min-h-full min-w-full` flex 센터링으로 변경 — 이미지가 작으면 중앙, 크면 자연 스크롤 (조명/비-조명 모두 적용)

### Added
- **픽셀화 적용하기**: 비-조명 탭(확산·노멀·스펙큘러·파랄락스·오클루전)에도 픽셀화 미리보기 옵션 추가
  - 우측 패널 상단 「미리보기」 섹션의 "픽셀화 적용하기" 체크박스 + 픽셀 그리드 슬라이더로 토글
  - canvas2D 다운샘플(`imageSmoothingEnabled=false`) + `image-rendering: pixelated`로 nearest-neighbor 렌더링
  - 조명 탭과 상태 공유 (`pixelatedPreview`, `pixelCells`)

### Changed
- 조명 탭 "픽셀화 미리보기" 라벨을 "픽셀화 적용하기"로 통일

## [1.27.9] - 2026-04-25

### Added
- **Map Maker (맵 생성) — Laigter 스타일 맵**: 이미지 우클릭 →「맵 생성」로 노멀·파랄락스(높이)·스펙큘러·오클루전 맵 생성 및 저장
  - Rust: `laigter_maps_preview`, `laigter_maps_export` (`_normal.png`, `_parallax.png`, `_specular.png`, `_occlusion.png`)
  - **Map Maker** 모달: 맵 파라미터 슬라이더·숫자 직접 입력, 저장할 맵 체크, 상단 탭(조명·확산·노멀 등)
  - **조명** 탭: WebGL2 실시간 조명 미리보기(멀티 라이트, 파랄락스, 툰, 픽셀화), Light 1 / Light 2 서브탭
  - 미리보기 **화면 맞춤 / 원본 크기**(미리보기 텍스처 1:1·스크롤), 조명 탭에서도 텍스처 종횡비 유지
- **실행취소**: `export_maps` 타입 — 맵 일괄 저장 후 Ctrl+Z로 휴지통 복원
- **ModalShell**: 선택적 `height`, `minHeight` — Map Maker 등 고정 레이아웃 모달용

### Changed
- Map Maker UI: 왼쪽 미리보기·오른쪽 옵션, 고정 모달 크기, 슬라이더 라벨/컨트롤 세로 배치로 겹침 방지

## [1.27.8] - 2026-04-24

### Added
- **Windows 스마트 앱 제어(SAC) 안내 시스템**: 서명 없는 설치 파일을 SAC가 조용히 차단해 자동 업데이트가 실패하던 문제 대응
  - 업데이트 모달에 Windows 전용 SAC 경고 배너 + "SAC 설정 열기" 버튼으로 설정 페이지 직행
  - 업데이트 시도 직전 localStorage 마커를 남겨 다음 실행 시 버전이 그대로면 `UpdateFailedModal`로 원인·해결 단계 안내 (24시간 TTL)
  - 새 Rust 커맨드 `open_sac_settings` — `ms-settings:windowsdefender-smart-app-control` URI 실행, 실패 시 `ms-settings:windowsdefender`로 폴백
  - Microsoft 공식 SAC 가이드 문서 링크 버튼 추가

### Changed
- 업데이트 플로우에서 플랫폼을 `navigator.userAgent`로 감지해 Windows에서만 SAC 안내 노출 (macOS는 기존 흐름 유지)

## [1.27.7] - 2026-04-23

### Added
- **사운드 미리듣기 팝업 신규**: 오디오 파일 선택 후 Space키로 미리듣기 모달 표시
  - 파일명·재생시간·플레이/리플레이 버튼 + Web Audio API 기반 파장 타임라인 캔버스 (클릭으로 탐색)
  - Space: 처음부터 리플레이 / ESC·외부 클릭: 닫기
  - 화살표 ↑↓←→ 로 그리드 선택 이동 시 선택이 오디오 파일이면 모달이 자동으로 새 파일을 재생
  - 지원 확장자: mp3, wav, aac, flac, ogg, m4a, opus, wma, aiff, alac, mid

### Changed
- **마크다운 미리보기 가독성 향상**: Markdown 원본 뷰에 highlight.js 구문 강조 적용(제목/강조/링크/코드 블록 색상)
- **마크다운 미리보기 Space로 닫기**: ESC 외에 Space 키로도 모달 닫기 지원

### Fixed
- **구글 드라이브 내부 이동 시 복제되는 버그**: 동일 클라우드 계정(마운트 루트가 같은) 내부 이동은 이동(move)으로, 로컬↔클라우드 등 볼륨 경계를 넘는 이동만 복사(copy)로 처리
- **다중 파일 드래그/OS드롭 중복 확인**: 대상 폴더에 같은 이름의 파일이 있으면 "덮어씌우시겠습니까?" 다이얼로그 표시, 중복 없는 파일은 즉시 이동/복사하고 중복만 확인 요청 (일반 OS 탐색기 동일 동작)
- **마크다운 편집기 열림 상태 Space 오동작**: 편집기가 열려 있을 때 Space로 뒤쪽에 미리보기 팝업이 뜨던 문제 수정

## [1.27.6] - 2026-04-22

### Added
- **마크다운 미리보기 모달 신규**: Space키로 .md 파일 미리보기 시 전용 모달 표시
  - `Preview` / `Markdown` 탭 전환 (선택 상태 localStorage 저장)
  - `편집` 버튼 — 편집기로 바로 전환
  - `복사` 버튼 — 전체 마크다운 원본 클립보드 복사
  - 본문 텍스트 드래그 선택 + Ctrl+C로 부분 복사 → MD 편집기 붙여넣기 지원
- **마크다운 편집기 라인 이동**: `Ctrl/Cmd + Alt + ↑/↓`로 현재 블록을 위/아래로 이동
  - 리스트 안에서는 해당 아이템만 이동 (주변 아이템과 스와프)
  - 단락/제목 등 최상위 블록은 블록 단위 이동
- **JSON 편집: 위치 추가**: 편집 모드에서 각 항목 옆에 `+`/🗑 버튼 — 원하는 위치에 키/요소 삽입 및 삭제
  - 빈 컨테이너 및 루트에 "맨 앞에 추가" 점선 버튼 제공
- **JSON 파일 Enter 키**: Enter 시 텍스트 에디터 대신 JSON 뷰어 + 편집 모드로 즉시 진입
- **파일명 명명 규칙 변환**: 다중 선택 후 우클릭 → "파일명 규칙 변경" 서브메뉴
  - `PascalCase` (빨강) / `camelCase` (파랑) / `snake_case` (녹색)
  - 확장자 유지, 대소문자만 다른 리네임도 임시 파일명 경유로 안전 처리
  - 실행취소 스택 등록 — Ctrl+Z로 복원 가능

### Fixed
- **구글 드라이브 마크다운 무한 로딩**: 클라우드 동기화 미완료 파일을 Space키로 미리보기할 때 앱이 마비되던 문제 — `read_text_file` 호출에 4초 타임아웃 추가 (MD/JSON/텍스트 미리보기 전부 적용)
- **MD 미리보기 → MD 편집기 붙여넣기 불가**: 전역 `Ctrl+C` 단축키가 네이티브 텍스트 복사를 가로채 HTML 클립보드 데이터가 비워지던 문제 — 미리보기 모달 열려있을 때 전역 단축키 스킵
- **MD 편집기 Ctrl+A → Delete 미동작**: 에디터 window 캡처 리스너의 `stopImmediatePropagation`이 Delete/Ctrl+A 등을 TipTap에 도달 전에 차단하던 문제 — ESC/Ctrl+S만 선택 차단
- **파일명 변경 중 드래그로 의도치 않은 폴더 이동**: 인라인 이름 변경 상태에서는 카드 드래그 시작을 금지



### Fixed
- **Windows fonttools 설치 실패 수정**: `download_fonttools` 커맨드가 Tauri 핸들러에 미등록되어 프론트엔드 호출 시 항상 실패하던 문제 해결

## [1.27.4] - 2026-04-15

### Fixed
- **Windows fonttools 포터블 패키지 수정**: `actions/setup-python`(비포터블 CPython) → `python-build-standalone`(재배치 가능)으로 교체
  - 자동 업데이트 후 fonttools "설치 실패" 오류 해결
  - macOS와 동일한 indygreg python-build-standalone 사용
  - `build-tools.yml`, `release.yml` 모두 수정

## [1.27.3] - 2026-04-14

### Fixed
- **macOS Ghostscript 포터블 패키지 수정**:
  - `install_name_tool` 후 ad-hoc codesign 재서명 추가 (서명 무효화 → macOS 실행 차단 해결)
  - `brew deps --installed`로 전체 transitive dylib 수집 (`libsharpyuv` 등 누락 해결)
  - `compress_pdf` GS_LIB 경로 구성 수정 (`Resource/Init` + `lib` 직접 참조)
  - `find_gs_path` 포터블 바이너리: `--version` 실행 대신 파일 크기 검증 (GS_LIB 없이 hang 방지)

## [1.27.2] - 2026-04-14

### Fixed
- **macOS PDF 압축/폰트 병합 실패 수정**: Ghostscript, fonttools를 Windows와 동일한 포터블 패키지 자동 다운로드 방식으로 통일
  - macOS: GitHub Releases에서 포터블 tar.gz 자동 다운로드 (Homebrew 불필요)
  - Ghostscript: dylib 의존성 포함 포터블 패키지 + DYLD_LIBRARY_PATH 설정
  - fonttools: Python+fonttools 사전 설치 패키지 (pip install 불필요)
  - 번들된 gs 바이너리 실행 검증 추가 (스텁/dylib 누락 시 포터블 다운로드로 폴백)
- **build-tools.yml**: macOS ARM64/x86_64 포터블 도구 빌드 job 추가

## [1.27.1] - 2026-04-11

### Added
- **코드 미리보기 (구문 강조)**: highlight.js 기반 코드 뷰어 — 구문 강조, 라인 번호, 코드 접기/펼치기, 텍스트 검색 (Ctrl+F)
  - 지원 확장자: .cs, .shader, .glsl, .hlsl, .lua, .rb, .php, .swift, .kt, .sh, .bat, .ps1, .r, .sql, .scala, .dart, .zig 외 다수
- **FBX 3D 파일 미리보기**: Three.js + FBXLoader 기반 3D 뷰어 — 마우스 드래그 회전, 휠 줌, 우클릭 패닝, 와이어프레임 토글
- **Google Drive 전용 컨텍스트 메뉴**: 구글 드라이브 경로 파일 우클릭 시 전용 메뉴 표시
  - "구글 드라이브로 열기" (웹에서 해당 폴더 열기)
  - "구글 드라이브 공유", "링크를 클립보드에 복사", "오프라인에서 사용하도록 설정"
  - macOS xattr 기반 파일 ID 추출 + .gsheet/.gdoc JSON doc_id 폴백
- **확장자 없는 파일 미리보기**: LICENSE, README, Makefile, Dockerfile 등 확장자 없는 알려진 텍스트 파일 Space키 미리보기 지원

### Fixed
- **JSON 미리보기 URL 파싱 버그**: URL 내 `//`를 주석으로 인식하여 값이 잘리는 문제 수정 (문자열 리터럴 보호 정규식)
- **구글 서비스 파일 Enter 키 열기**: .gsheet/.gdoc/.gslides/.gmap 파일이 마크다운 에디터로 열리던 버그 수정 → OS 기본 앱으로 열기
- **마크다운 편집기 빈 줄 문제**: 복사 시 과도한 빈 줄 삽입 + 저장/재로드 시 사용자 빈 줄 유실 문제 수정
- **Ctrl+Alt+C 경로 복사 미작동**: macOS에서 Alt 키가 `e.key`를 특수문자로 변환하여 동작하지 않던 문제 수정 (`e.key` → `e.code`)
- **FBX PCFSoftShadowMap 경고**: Three.js deprecated 경고 제거 (PCFShadowMap 사용)
- **키보드 단축키 수식키 가드 강화**: 모든 단축키에 명시적 `!e.shiftKey` / `!e.altKey` 가드 추가하여 상위 조합 가로채기 방지

## [1.27.0] - 2026-04-11

### Changed
- **코드 리팩토링 Phase 4-6 완료**: Rust 백엔드 에러 타입 통합, 문서화 및 테스트 강화
  - **Phase 4**: 중앙 집중식 에러 타입 시스템 구축
    - `modules/error.rs` 신규 생성 (296줄) — AppError enum + From trait 자동 변환
    - `Result<T, String>` → `Result<T>` 패턴 전환 (61개 Tauri 커맨드)
    - `modules/constants.rs` 신규 생성 (119줄) — 매직 넘버 중앙화
    - `tool_ops` 모듈 분리: ghostscript.rs (579줄), fonttools.rs (714줄), ffmpeg.rs (41줄)
    - cargo-clippy 경고 수정 (`.cargo/config.toml` rustflags 설정)
  - **Phase 5**: 시스템 모듈 재구성
    - `system_ops` 모듈 분리: file_explorer.rs (269줄), file_icon.rs (292줄), file_search.rs (339줄), clipboard.rs (299줄)
    - AppError 패턴 전면 적용 (ToolNotFound, ToolExecution 등 구체적 에러 타입)
  - **Phase 6**: 테스트 및 문서화
    - `file_ops.rs` 단위 테스트 15개 추가 (create_directory, rename_item, copy_items 등)
    - `types.rs` 단위 테스트 8개 추가 (classify_file 확장자별 검증)
    - `helpers.rs` 단위 테스트 5개 추가 (find_unique_path, get_copy_destination 등)
    - `error.rs`, `helpers.rs` 전체 rustdoc 문서화 (/// 주석 + 사용 예제)
    - 전체 모듈 AppError 마이그레이션 완료 (file_ops, image_ops, media_ops, system_ops)
  - **효과**: 타입 안전성 강화, 에러 처리 일관성 확보, 자동 테스트 커버리지 확대

## [1.26.0] - 2026-04-11

### Changed
- **외부 도구 빌드 번들링**: FFmpeg, Ghostscript, fonttools를 런타임 다운로드 방식에서 빌드 시 번들링 방식으로 전환
  - 더 이상 네트워크 연결 없이 모든 기능 사용 가능
  - 안정성 대폭 향상 — 도구를 찾지 못하는 오류 근본 해결
  - CI 워크플로우에서 빌드 전 자동 다운로드 후 번들링
  - Windows/macOS 모두 도구가 실행 파일과 함께 패키징됨

### Removed
- **런타임 다운로드 로직 제거**: FFmpeg, Ghostscript, fonttools 자동 다운로드 기능 삭제
  - 빌드에 포함되므로 다운로드 불필요
  - 다운로드 실패·경로 감지 실패 등 네트워크 관련 오류 완전 제거

## [1.25.25] - 2026-04-10

### Changed
- **FFmpeg 자동 다운로드 개선**: 기능 사용 시점에 FFmpeg가 없으면 자동으로 다운로드 시도
  - 백그라운드 설치 실패 시에도 동작 보장
  - 상세 디버깅 로그 추가 (설치 경로, 다운로드 진행, 압축 해제 상태)
  - Windows: `%LOCALAPPDATA%\com.quickfolder.widget\ffmpeg\` 경로 검증 강화

### Fixed
- **Windows FFmpeg 경로 감지 강화**: 다운로드 후 파일을 찾지 못하던 문제에 대한 상세 로그 추가

## [1.25.24] - 2026-04-10

### Added
- **Windows 포터블 FFmpeg 자동 설치**: 앱 시작 시 FFmpeg를 자동으로 다운로드하여 설치
  - GitHub Releases(`portable-tools-v1`)에서 사전 빌드된 포터블 ZIP 다운로드
  - `%LOCALAPPDATA%\com.quickfolder.widget\ffmpeg\` 경로에 설치하여 앱 업데이트와 무관하게 유지
  - 이미 설치된 도구는 스킵하여 중복 다운로드 방지
  - 백그라운드 설치로 앱 시작 지연 없음

### Changed
- **FFmpeg 경로 우선순위**: Windows에서 포터블 경로를 최우선으로 탐색
- **build-tools.yml 워크플로우**: FFmpeg 포터블 빌드 단계 추가 (gyan.dev에서 다운로드)

### Fixed
- **Windows 빌드 오류 수정**: `dirs` 크레이트 의존성 추가, 사용하지 않는 import 제거

## [1.25.22] - 2026-04-10

### Added
- **GIF 압축 4가지 옵션**: 압축 품질(높음/보통/낮음) + 크기 50% 축소 선택 가능
  - 높음 (256색): 최고 품질, 용량 약간 감소
  - 보통 (128색): 균형잡힌 품질, 용량 중간 감소 (기본값)
  - 낮음 (64색): 낮은 품질, 용량 많이 감소
  - 크기 50% 축소: 해상도를 절반으로 축소하여 용량 추가 감소
- **동영상 편집 - 크롭(영역 선택)**: Box 드래그로 영역 선택 후 자르기
  - 좌우 화살표로 1프레임씩 이동하며 정확한 크롭 영역 설정
  - 선택 영역 실시간 미리보기 + 픽셀 좌표 표시
  - 원본 해상도 유지 또는 크기 조정 옵션
- **동영상 편집 - GIF 내보내기**: 선택 구간을 GIF 애니메이션으로 변환
  - FFmpeg 팔레트 128색 제한 + 디더링·프레임 차이 인코딩으로 최적화
  - 크기 조정 옵션 (원본/50%/25%)
  - 프레임 레이트 선택 (15/24/30 fps)
- **동영상 편집 툴바**: 타임라인 썸네일 스트립 + 시작/끝점 마커 드래그
  - 시작/끝 시간 직접 입력 필드
  - 1프레임 단위 이동 버튼 (◄◄/►►)
  - 선택 구간 내보내기/삭제/GIF 변환 버튼

### Fixed
- **동영상→GIF 내보내기 팔레트 생성 실패**: FFmpeg 필터 문법 수정 (filter_complex → vf/lavfi)
- **경고 정리**: 사용하지 않는 import·함수 제거 (50개 → 43개 경고)

## [1.25.21] - 2026-04-10

### Added
- **GIF 압축 모달 기본 구조**: 품질 선택 UI 구현 (실제 기능은 1.25.22에서 완성)

### Fixed
- **버전 동기화**: package.json, tauri.conf.json, Cargo.toml 버전 일치

## [1.25.20] - 2026-04-10

### Added
- **JSON 뷰어 편집 기능**: JSON 파일 미리보기에서 키(key)와 값(value) 직접 편집 가능
  - 편집 모드: 키 이름 클릭으로 수정, 값 타입별 입력 필드 제공
  - 문자열/숫자/불리언 값 실시간 편집
  - 중복 키 이름 자동 검증
  - 저장/취소 버튼으로 파일 반영 또는 되돌리기
- **JSONC(주석 포함 JSON) 지원**: tsconfig.json 등 주석이 포함된 JSON 파일 자동 파싱
  - 한 줄 주석(`//`) 및 블록 주석(`/* */`) 제거 후 파싱
  - `tsconfig.app.json`, `tsconfig.node.json` 등 정상 표시

### Changed
- **JSON 파일 기본 동작**: Enter 키 또는 더블클릭 시 JSON 뷰어로 열기 (이전: OS 기본 텍스트 에디터)
- **JSON 뷰어 파일명 표시**: 확장자 제외한 파일명만 표시 (예: `tsconfig.app` 대신 `tsconfig`)

### Fixed
- **JSON 파일 미리보기 오류**: 파일명에 점이 여러 개 포함된 경우(`.app.json`) 정상 인식

## [1.25.19] - 2026-04-07

### Added
- **Ghostscript 포터블**: GitHub Releases에서 사전 빌드된 포터블 ZIP 다운로드·추출 (NSIS 설치 없이 즉시 사용)
- **fonttools 포터블**: Python + fonttools 포터블 ZIP을 GitHub Releases에서 다운로드·추출 (pip/winget 불필요)
- **CI 워크플로 (`build-tools.yml`)**: NSIS 인스톨러를 7-zip으로 추출해 Ghostscript 포터블 패키지 자동 빌드

### Changed
- **PDF 미리보기**: pdfjs-dist Canvas 렌더링으로 교체 — 플랫폼 무관 동일 UI (페이지 탐색, 너비/페이지 맞춤, 줌)
- **PDF 미리보기 기본값**: 맞춤 모드 기본값을 너비 맞춤 → 페이지 맞춤으로 변경

### Fixed
- **Windows Ghostscript 설치**: NSIS 무음 설치 시도 제거, winget `--scope user` 추가로 UAC 없이 설치

## [1.25.18] - 2026-04-06

### Added
- **Ghostscript (`download_gs`)**: Windows에서 공식 설치 파일 다운로드·무음 설치 후 `gswin64c.exe`/DLL을 앱 폴더로 복사 (ffmpeg sidecar와 동일 UX), 이후 winget·Chocolatey 폴백
- **fonttools sidecar**: 실행 파일 옆 `python_fonttools_embed/` — Windows embeddable Python + get-pip + pip, macOS/Linux는 python-build-standalone `install_only` tarball + pip (`download_fonttools` / `install_fonttools`)
- **Tauri 커맨드**: `download_gs`, `download_fonttools`

### Changed
- **Ghostscript 탐색 (Windows)**: App Paths 레지스트리·`ProgramFiles` 스캔·sidecar `gswin64c.exe` 우선, 무창 `gswin64c --version` 검사
- **폰트 병합**: 시스템 Python 없이도 sidecar 런타임으로 동작 가능, `FontMergeModal`에서 `download_fonttools` 호출

### Fixed
- **Windows Ghostscript**: 레지스트리 `REG_SZ`/`REG_EXPAND_SZ` 값 파싱 오프셋, winget `--silent`·Chocolatey 순차 시도
- **폰트 병합 / fonttools**: GUI에서 PATH가 비어도 `py` 런처·레지스트리·`LocalAppData\Programs\Python` 등으로 Python 탐색, `python -m pip`로 설치

## [1.25.17] - 2026-04-06

### Added
- **PDF 압축**: Ghostscript 기반 고화질 압축 (`-dPDFSETTINGS=/printer`), 우클릭에서 즉시 실행
- **Ghostscript 자동 설치**: macOS Homebrew 경로·셸 폴백, Windows `winget` + `C:\Program Files\gs\...\bin\gswin64c.exe` 직접 탐색 (GUI PATH 이슈 완화)
- **클립보드 대용량 복사 진행률**: `copy_items_with_progress` — 파일 개수 기준 0~100%, 현재 파일명 표시 (클라우드 드라이브 등)
- **붙여넣기 진행 UI**: 복사 중 폴더·파일명, 퍼센트 바, OS 드래그앤드롭 복사에도 동일 표시

### Changed
- **PDF 압축 메뉴**: 저화질/중간/고화질 선택 제거, 고화질만 사용

### Fixed
- **macOS Ghostscript 설치**: `brew`가 PATH에 없을 때 `/opt/homebrew` 등에서 탐색
- **복사 중 고스트 항목**: `pendingCopyPaths`가 FileGrid에 전달되지 않아 썸네일 반투명·스피너가 보이지 않던 문제
- **경로 비교**: 붙여넣기 pending 해제 시 경로 정규화(`normalizeFsPath`)로 일치
- **Windows Ghostscript**: `install_gs` 성공 후 실제 `gswin64c` 탐색 여부 검증, winget 실패 시 로그 안내

## [1.25.16] - 2026-04-06

### Fixed
- **마크다운 Tab 들여쓰기**: 글로벌 키 캡처에서 Tab 키 예외 처리하여 리스트 들여쓰기 정상 동작

## [1.25.15] - 2026-04-06

### Fixed
- **이미지 편집 저장**: `save_annotated_image` Rust 커맨드 추가 (드로잉 합성 → `{stem}_edit.png` 저장)
- **ffmpeg 경로 탐색**: macOS homebrew 경로(`/opt/homebrew/bin/ffmpeg`) 등 일반 설치 경로 직접 확인 추가

## [1.25.14] - 2026-04-05

### Added
- **동영상 편집 기능**: 미리보기에서 "편집" 버튼으로 편집 모드 진입
  - 타임라인 썸네일 스트립 (프레임 캡처 배경)
  - 시작점/끝점 드래그 선택 (드래그 시 해당 프레임 표시)
  - 시작점/끝점 시간 직접 입력 필드
  - 1프레임 단위 이동 버튼 (◄◄/►►) + Ctrl+화살표/Ctrl+Alt+화살표
  - 선택 구간 내보내기 (trim) + 선택 구간 삭제 (cut)
  - 처리 중 스피너 + 진행률 표시
  - 완료 후 파일 목록 즉시 갱신

## [1.25.13] - 2026-04-05

### Added
- **마크다운 이모티콘 툴바**: 문서 작성용 이모티콘 버튼 라인 추가 (✅❌⭐📌🔍📅📝💾📁✏️💡⚠️🔗🔒🎯🚀👍❤️🔥⏰)
- **폴더 해제 기능**: Ctrl+Alt+G로 폴더 내용물을 꺼내고 폴더 삭제 (확인 다이얼로그 포함)

## [1.25.12] - 2026-04-04

### Added
- **폰트 미리보기**: 폰트 파일 선택 후 Spacebar로 폰트 테스트 팝업 (크기 조절, 프리셋 A-Z/a-z/0-9/가-힣/Random, 텍스트 입력 프리뷰)
- **폰트 병합**: 2개 폰트 선택 → 우클릭 "폰트 병합" 또는 Ctrl+Shift+Alt+F (A에 없는 글리프를 B에서 복사, Python fonttools 사용)
- **FileType::Font**: 폰트 파일(TTF/OTF/WOFF/WOFF2/TTC) 전용 분류 추가

### Fixed
- **폰트 미리보기 로딩**: @font-face format 수정 (truetype/opentype 올바른 포맷명 사용)
- **폰트 병합 스크립트**: Merger 대신 글리프 단위 복사 방식으로 개선 (cmap/glyf/hmtx 직접 복사)
- **Random 텍스트**: 글자 조합 → 단어 조합 방식으로 변경 (School, 학생, Pixel, 숲 등)

## [1.25.11] - 2026-04-04

### Fixed
- **업데이트 팝업 변경사항**: CHANGELOG.md를 항상 우선 가져오도록 수정 (GitHub Release 기본 메시지 무시)

## [1.25.10] - 2026-04-04

### Added
- **클립보드 이미지 즉시 저장**: Ctrl+Shift+V로 스크린샷/복사 이미지를 현재 폴더에 Screenshot_N.png로 저장
- **Notion/Slack 파일 붙여넣기 호환**: macOS에서 파일 복사(Cmd+C) 후 Notion, Slack 등 외부 앱에 붙여넣기 지원

### Fixed
- **업데이트 팝업 변경사항 표시**: CHANGELOG.md에서 해당 버전의 변경사항을 가져와 업데이트 팝업에 표시
- **macOS 클립보드 파일 복사**: osascript 방식으로 변경하여 Finder와 동일한 클립보드 포맷 사용
- **Cmd+C/X 브라우저 간섭 방지**: e.preventDefault() 추가로 WebView 기본 동작이 클립보드를 덮어쓰지 않도록 수정

## [1.25.9] - 2026-04-04

### Added
- **배경 제거 Trim 기본 활성화**: 배경 제거 시 투명 여백 Trim이 기본값으로 켜짐
- **PSD 미리보기 편집 지원**: PSD/PSB 파일도 크롭·드로잉 편집 가능
- **종류 정렬 확장자별 그룹화**: 종류 정렬 시 PSD/PNG/JPG 등 확장자별로 별도 그룹 + 구분선
- **삭제/복제 프로그레스 표시**: 대용량 파일 삭제·복제 시 진행 오버레이 표시
- **키보드 단축키 추가**: Ctrl+Shift+M (마크다운 생성), Ctrl+Shift+P (동영상 압축), Ctrl+Shift+Z (ZIP 압축), Ctrl+Shift+Alt+Z (압축 해제), Ctrl+Shift+T (태그 추가)

### Fixed
- **Windows 관리자 삭제**: PowerShell 이스케이핑 문제 수정 (임시 .ps1 파일 방식)
- **.ico 썸네일 생성**: image crate ICO feature 활성화 + 전용 디코딩 핸들러
- **단축키 충돌 방지**: Ctrl+키와 Ctrl+Shift+키 조합이 서로 간섭하지 않도록 수식키 가드 추가

## [1.25.8] - 2026-04-03

### Fixed
- **빌드 오류 수정**: DrawingCanvas.tsx 파일이 git에 포함되지 않아 CI 빌드 실패하던 문제 해결

## [1.25.7] - 2026-04-03

### Fixed
- **편집 툴바 위치 개선**: 이미지 미리보기 편집 툴바를 화면 좌측 고정에서 모달 내부 좌측으로 이동
- **편집 툴바 클릭 시 창 닫힘 수정**: 툴바 도구 클릭 시 미리보기가 닫히는 문제 해결

## [1.25.6] - 2026-04-02

### Added
- **배경 제거 Trim 옵션**: 배경 제거 시 투명 여백을 자동으로 잘라내는 "여백 제거" 체크박스 추가
- **이미지 미리보기 배경 제거 바로가기**: 미리보기 모달 헤더에 "배경 제거" 버튼 추가 (크롭 선택 시 "PNG 저장"으로 전환)

### Fixed
- **마크다운 에디터 Tab 들여쓰기**: 리스트 항목에서 Tab/Shift+Tab으로 들여쓰기/내어쓰기 지원
- **마크다운 복사 버튼**: .md 파일은 마크다운 서식으로, 그 외는 텍스트로 복사 (툴팁 구분 표시)
- **크롭 UI 개선**: 저장 버튼을 헤더로 이동, ESC 키로 선택 영역 초기화

## [1.25.5] - 2026-04-01

### Added
- **이미지 크롭(영역 추출)**: 이미지 미리보기 모달에서 드래그로 사각형 영역 선택 후 PNG 저장
  - 모서리 핸들 드래그로 크기 조절, 영역 내 드래그로 이동
  - Shift+드래그로 1:1 정사각형 비율 고정
  - 실시간 픽셀 크기 표시 (원본 해상도 기준)
  - 원본 파일과 같은 폴더에 `{파일명}_crop.png`으로 저장

## [1.25.4] - 2026-04-01

### Added
- **배경 제거 기능**: 이미지 우클릭 → "배경 제거"로 흰색 배경을 투명하게 변환
  - 플러드 필 기반 알파 매팅 + 색상 디컨태미네이션 (프린지/계단 현상 방지)
  - 마술봉: 클릭으로 제거할 배경 영역 직접 지정
  - 줌 인/아웃 + 마우스 드래그 패닝 (원본/결과 동기 스크롤)
  - 미리보기 배경색 전환 (체커보드, 검정, 흰색 등) — 엣지 품질 확인용
  - 제거 범위/경계 부드러움 슬라이더 (실시간 미리보기)
  - 다중 파일 일괄 처리 지원
  - 설정값(threshold, feather, 배경색) localStorage 자동 저장
- **상태바 버전 표시**: 파일 탐색기 하단바 우측에 버전 정보 표시

## [1.25.3] - 2026-03-30

### Added
- **ZIP 압축 풀기**: .zip 파일 우클릭 → "압축 풀기" 메뉴 (파일명 폴더에 해제, 중복 폴더명 자동 회피)
- **Windows 관리자 권한 삭제**: 파일 삭제 실패 시 "관리자 권한으로 삭제하시겠습니까?" 확인 팝업 (UAC 프롬프트)
- **창 도킹 단축키**: Ctrl(Cmd)+Alt+Shift+화살표로 창을 디스플레이 절반 크기로 도킹 (좌/우/상/하)
- **Alt+클릭 전체 접기/펼기**: 사이드바 섹션 타이틀 Alt+클릭 시 모든 카테고리 접기/펼기 토글
- **텍스트 파일 편집기 확장**: .md 외 .json, .txt, .js, .ts, .css 등 모든 텍스트 파일 편집 지원

### Changed
- **정렬 화살표 방향 표시**: 오름차순 ↑ / 내림차순 ↓ 아이콘으로 현재 정렬 상태 시각화
- **사이드바 고정 영역**: 최근항목/데스크탑/다운로드 버튼을 스크롤 영역 밖 상단에 고정

## [1.25.2] - 2026-03-26

### Added
- **도움말 팝업**: 사이드바 ? 아이콘 클릭 시 단축키/파일 탐색기/사이드바 사용법 안내 (카테고리별 탭)
- **Shift+Delete 확인 다이얼로그**: 영구삭제 시 "되돌릴 수 없습니다" 최종 확인 팝업 추가
- **업데이트 변경사항 표시**: 자동 업데이트 팝업에 커밋 기반 변경사항 목록 표시

### Changed
- **사이드바 헤더 통합**: 접기 아이콘 행 + 버튼 행을 한 줄로 합침
- **탭 태그 텍스트 가독성**: 밝은 accent 색상에서 태그 텍스트를 어두운 색으로 자동 전환 (WCAG 대비)

## [1.25.1] - 2026-03-24

### Added
- **헤더 버전 표시**: QuickFolder 헤더 제목 옆에 현재 버전 정보 표시

### Fixed
- **사이드바 경로 동기화**: 폴더 이름 변경 시 사이드바 즐겨찾기 경로 자동 갱신 (부모 폴더 포함)
- **사이드바 삭제 동기화**: 탐색기에서 폴더 삭제 시 사이드바 즐겨찾기에서 자동 제거

## [1.25.0] - 2026-03-23

### Added
- **Ctrl+더블클릭 새 탭**: 탐색기에서 Ctrl+폴더 더블클릭 시 신규 탭으로 열기
- **ICO/ICNS 변환**: PNG 파일 우클릭 → ".ico 변환" / ".icns 변환" 메뉴 (원본 유지)
- **엔트리 복제**: 파일/폴더 우클릭 → "엔트리 복제" — 파일명(확장자 제외) 목록을 클립보드에 복사 (구글 시트 행별 붙여넣기 호환)
- **동영상 플레이 아이콘**: 동영상 썸네일 중앙에 반투명 플레이 아이콘 오버레이
- **ICNS 미리보기/썸네일**: ICNS 파일 스페이스바 미리보기 + 탐색기 썸네일 지원
- **ICO/ICNS 규격 표시**: ico/icns 크레이트로 가장 큰 아이콘 크기 표시

### Changed
- **.md/.sh/.json 아이콘**: FileText(종이 모양) 아이콘 + 문서 색상으로 통일
- **lucide 아이콘 크기**: OS 네이티브 아이콘과 동일한 비율(thumbnailSize × 0.6)로 조정

### Fixed
- **선택 해제 시 회색 잔존**: 빈 공간 클릭/박스 드래그 시 focusedIndex 리셋
- **Ctrl+A 필터 반영**: 확장자 필터 상태에서 표시된 파일만 전체 선택
- **PSD 스페이스바 깜빡임**: 같은 파일 재로딩 방지
- **PSD 시스템 아이콘 복원**: 이미지 타입 전체 skip 대신 썸네일 생성 확장자만 skip

## [1.24.1] - 2026-03-23

### Fixed
- **마크다운 복사 버그**: 복사/저장 시 제어 문자(zero-width space 등) 제거 — 터미널 붙여넣기 시 먹통 현상 해결

## [1.24.0] - 2026-03-22

### Added
- **사이드바 Ctrl+클릭 → 신규 탭**: 사이드바 폴더를 Ctrl(Cmd)+클릭하면 새 탭으로 열기, 일반 클릭은 현재 탭 경로 변경
- **데스크탑 바로가기**: 사이드바에 "데스크탑" 기본 항목 추가 (macOS/Windows 자동 경로 감지)
- **마크다운 편집기 화살표 프리셋**: 툴바에 →, ←, ↔ 삽입 버튼 + `->`, `<-`, `<->` 입력 시 자동 변환
- **마크다운 원본 복사 버튼**: 편집기 헤더에 "복사" 버튼 — 순수 텍스트 마크다운으로 클립보드 복사 (터미널 붙여넣기 호환)

### Changed
- **테마 반응형 색상**: 카테고리/폴더 커스텀 색상이 라이트/다크 모드에 따라 명도 자동 조정 (HSL 기반 가독성 확보)
- **사이드바 검색 제거**: 불필요한 검색 기능 제거, 헤더 버튼 우측 정렬

### Fixed
- **마크다운 편집기 닫기**: ESC 키 및 외부(오버레이) 클릭으로 편집기 닫기 가능
- **탭 무한 생성 방지**: 사이드바 폴더 클릭 시 새 탭이 계속 추가되던 문제 수정 — 현재 탭 경로를 변경하는 방식으로 전환

## [1.23.0] - 2026-03-21

### Added
- **내장 마크다운 편집기**: 탐색기 빈 공간 우클릭 → "마크다운" 메뉴로 .md 파일 생성, Enter 키로 TipTap WYSIWYG 편집기 열기
  - 서식 툴바: Bold, Italic, H1~H3, 목록, 체크리스트, 코드 블록, 인용, 구분선
  - 마크다운 단축 입력: `# ` → H1, `- ` → 목록, `[] ` → 체크리스트 등 (Notion 스타일)
  - 자동 저장 (1.5초 디바운스) + Ctrl+S/Cmd+S 수동 저장
  - 닫기 시 미저장 내용 자동 flush
  - 파일 생성 Undo (Ctrl+Z) 지원
- **빈 공간 컨텍스트 메뉴**: 탐색기 빈 공간 우클릭 시 "새 폴더" + "마크다운" 메뉴 표시
- **Rust 백엔드 커맨드**: `create_text_file`, `write_text_file` 추가

### Fixed
- **미리보기 깜빡임 수정**: 같은 타입 파일 간 미리보기 전환 시 불필요한 닫기/열기 제거
- **폴더 미리보기 차단**: 스페이스바 및 화살표 이동 시 폴더에 대해 미리보기 실행되지 않도록 수정
- **탭 포커스 유지**: 상위 폴더로 이동 시 동일 경로의 다른 탭으로 자동 전환되던 문제 수정
- **편집기 단축키 충돌**: 마크다운 편집기 내에서 Cmd+B 등 글로벌 단축키가 동작하던 문제 수정

## [1.22.0] - 2026-03-21

### Added
- **탭-파일 조작 동기화**: 폴더 이름 변경 시 해당 폴더 탭의 이름/경로 자동 갱신, 폴더 삭제 시 탭 자동 제거
- **컬럼 뷰 디렉토리 캐시**: 이전에 방문한 폴더를 즉시 표시 (IPC 호출 없이), 백그라운드에서 최신 데이터 갱신

### Fixed
- **컬럼 뷰 탭 전환 버그**: 탭 변경 시 이전 탭의 컬럼/미리보기가 잔류하던 문제 수정 (루트 경로 기반 동기화)
- **컬럼 뷰 뷰 전환 버그**: 그리드→컬럼 재진입 시 컬럼이 표시되지 않던 문제 수정

### Changed
- **코드 구조 대규모 리팩토링**: 확장 가능한 구조로 전환
  - `index.tsx` 2,100줄 → 1,300줄 (5개 커스텀 훅 분리: useFileOperations, useClipboard, useKeyboardShortcuts, useModalStates, useSearchFilter)
  - `ContextMenu.tsx` 25+ props → 4 props (데이터 기반 레지스트리 패턴)
  - 모달 4개 공통 인프라 추출 (ModalShell, modalStyles) — 각 모달 40-60줄 감축
  - `pathUtils.ts` 유틸리티 5개 함수 추가, 17개 파일에서 40+ 패턴 교체
  - Rust `helpers.rs` 모듈 분리 (경로 중복 회피, 복사 네이밍, 스프라이트 캔버스)

## [1.21.0] - 2026-03-21

### Added
- **Ctrl+G 그룹핑 Undo**: 파일 그룹화(Ctrl+G) 후 Ctrl+Z로 되돌리기 지원 (파일 원위치 복원 + 빈 폴더 삭제)
- **스프라이트 시트 패킹**: 폴더 또는 다중 이미지 선택 → 우클릭 "시트 패킹"으로 스프라이트 시트 생성 (행/열/셀 크기 조절, 프리셋, 시퀀스 재생 미리보기)
- **스프라이트 시트 언패킹**: PNG 파일 우클릭 → "시트 언패킹"으로 시트를 개별 프레임으로 분할 저장
- **컬럼 뷰 동영상 재생**: 컬럼 뷰에서 동영상 선택 시 인라인 비디오 플레이어 표시 (Space 재생/정지, 좌우 화살표 탐색)
- **컬럼 뷰 텍스트 미리보기**: 코드, 마크다운, 텍스트 파일의 내용을 컬럼 뷰 미리보기에 표시

### Fixed
- **컬럼 뷰 이미지 맞춤**: 큰 이미지가 패널 크기에 맞게 자동 축소 (스크롤 제거)
- **시트 패킹 프레임 미리보기**: 셀 크기가 커져도 프레임이 잘리지 않도록 스케일링 적용

### Changed
- **컬럼 뷰 성능 최적화**: 이중 리렌더 제거, selectedPaths Set 변환, 안정적 핸들러 참조로 폴더 탐색 체감 속도 개선
- **CLAUDE.md Undo 규칙**: 모든 파일 조작 기능에 Ctrl+Z 실행취소 필수 지원 규칙 추가

## [1.20.1] - 2026-03-20

### Fixed
- **폴더 태그 항상 표시**: 프로젝트 태그 배너가 활성 탭뿐 아니라 모든 탭에서 항상 표시되도록 수정
  - 배너를 absolute → 인라인 배치로 변경하여 `overflow-x: auto` 잘림 문제 해결

## [1.20.0] - 2026-03-20

### Fixed
- **미리보기 닫힘 버그**: 이미지→동영상 등 미리보기 타입 전환 시 이전 상태가 정리되지 않던 문제 수정
- **동영상 미리보기 스페이스바**: 동영상 재생 중 스페이스바가 미리보기를 닫는 대신 플레이/스탑 동작 유지
- **동영상 미리보기 자동 전환**: 동영상 시청 중 화살표 키로 이동해도 미리보기가 자동 전환되지 않도록 수정

### Added
- **세부사항 뷰 헤더 클릭 정렬**: 컬럼 헤더 클릭으로 정렬 전환 (같은 컬럼 클릭 시 asc↔desc 토글, ▲/▼ 표시)
- **세부사항 뷰 컬럼 리사이즈**: 모든 컬럼(이름/날짜/크기/형식) 경계 드래그로 너비 조정 가능, 세로 구분선 표시
- **컬럼 뷰 PSD/PSB 미리보기**: 컬럼 뷰에서 PSD/PSB 파일 선택 시 우측 미리보기에 썸네일 표시
- **컬럼 뷰 패널 리사이즈**: 컬럼 경계 드래그로 패널 너비 조정 (최소 150px)
- **컬럼 뷰 원본 크기 미리보기**: 이미지 미리보기가 원본 크기로 표시 (최대 높이 1024px, 비율 유지)

### Changed
- **세부사항 뷰 컬럼 순서**: 이름 → 날짜 → 크기 → 형식으로 변경
- **세부사항 뷰 레이아웃**: 컬럼이 콘텐츠 기반 좌측 정렬 (이름 길이에 따라 자연스러운 간격)
- **컬럼 뷰 스페이스바 비활성화**: 컬럼 뷰에서는 이미 미리보기 패널이 있으므로 스페이스바 미리보기 토글 비활성화
- **설정 영속화**: 세부사항 뷰 컬럼 너비, 컬럼 뷰 패널 너비가 localStorage에 저장되어 앱 재시작 시 복원

## [1.19.0] - 2026-03-20

### Added
- **폴더 태그 (프로젝트명)**: 폴더 우클릭 → "태그 추가"로 프로젝트명 태깅
  - 태그된 폴더 아이콘에 뱃지 표시
  - 하위 폴더 진입 시 활성 탭 위에 프로젝트명 배너 자동 표시
  - 부모 태그 상속으로 동일 이름 탭 구분 가능
  - "태그 해제"로 태그 제거, localStorage 영속화

### Changed
- **스크롤 위치 복원**: 폴더 진입 후 뒤로 이동 시 이전 스크롤 위치 자동 복원

## [1.18.0] - 2026-03-20

### Added
- **이미지 픽셀화**: PNG/JPG 이미지 우클릭 → "픽셀화"로 픽셀아트 변환
  - 실시간 미리보기 (확대 + 실제 크기 좌우 비교)
  - 출력 크기 선택 (16/32/48/64/128/256px 버튼)
  - 픽셀 크기 슬라이더 (출력 크기에 비례하여 범위 자동 조정)
  - 컬러 수 감소 (Median-cut 양자화: 4/8/16/32/64/128/256 컬러, 기본 16)
  - 저장 시 `{파일명}_pixel.png` 생성, 중복 시 자동 넘버링

## [1.17.4] - 2026-03-19

### Added
- **Hide Text 필터**: 필터 메뉴 하단에 Hide Text 체크박스 추가, 그리드 뷰에서 파일명/크기 텍스트를 숨기고 썸네일만 표시

## [1.17.3] - 2026-03-19

### Changed
- **동영상 미리보기 키보드 단축키**: 동영상 재생 중 좌우 화살표로 5초 탐색 (Shift: 10초), Space로 재생/일시정지
  - 동영상 미리보기 상태에서 화살표 키가 파일 이동 대신 시간 탐색으로 동작

## [1.17.2] - 2026-03-19

### Changed
- **기본 정렬 순서 변경**: 날짜 내림차순(최신순)이 기본 정렬
- **정렬 설정 영속화**: 사용자가 변경한 정렬 기준과 방향을 localStorage에 저장하여 재시작 시 유지

## [1.17.1] - 2026-03-19

### Added
- **동영상 압축 품질 선택**: 우클릭 → "동영상 압축" 서브메뉴에서 3단계 품질 선택
  - 보통 화질: 높은 압축률 (macOS CRF 32, Windows CRF 28)
  - 좋은 화질: 균형 잡힌 품질 (macOS CRF 28, Windows CRF 23)
  - 최고 화질: 최소 압축 (macOS CRF 22, Windows CRF 18)

### Fixed
- **Windows ffmpeg 콘솔 창 숨기기**: 압축 실행 시 터미널 창이 뜨지 않도록 CREATE_NO_WINDOW 플래그 적용

## [1.16.1] - 2026-03-19

### Fixed
- **Windows 동영상 압축 호환성**: Windows에서 H.264 코덱 사용 (H.265는 WebView2 미지원으로 썸네일/재생 불가)
  - macOS: H.265 (HEVC, CRF 28, hvc1 태그)
  - Windows: H.264 (AVC, CRF 23)

## [1.16.0] - 2026-03-18

### Added
- **동영상 압축 (H.265)**: 동영상 파일 우클릭 → "동영상 압축"으로 H.265 기반 압축 파일 생성
  - ffmpeg-sidecar 크레이트로 첫 실행 시 ffmpeg 자동 다운로드
  - Tauri Channel로 실시간 인코딩 진행률 표시 (시간, 속도)
  - CRF 28, AAC 128k, hvc1 태그 (Apple 호환)
  - 출력 파일명 충돌 시 자동 넘버링 (`_comp`, `_comp_2`, ...)

### Changed
- **자연 정렬 (Natural Sort)**: 파일명 숫자를 자연수로 인식하여 정렬 (1, 2, 11, 111 순서)

## [1.15.0] - 2026-03-18

### Added
- **탭 고정 기능**: 탭 우클릭 → "탭 고정"으로 탭을 고정, 고정된 탭은 빨강 배경 + 핀 아이콘 표시
  - 고정 탭은 Ctrl+W, 중간 클릭, X 버튼으로 닫히지 않음
  - Ctrl+Alt+W (다른 탭 모두 닫기) 시에도 고정 탭은 유지
  - 고정 탭은 자동으로 탭바 왼쪽에 모임 (Chrome 스타일)
  - 우클릭 → "탭 고정 해제"로 해제 가능

## [1.14.0] - 2026-03-16

### Added
- **실행취소 (Ctrl+Z / Cmd+Z)**: 파일 삭제 및 이름 변경을 최대 10단계까지 되돌리기
  - 삭제: 휴지통에서 원래 위치로 자동 복원
  - 이름 변경: 이전 이름으로 즉시 복원
- **macOS Finder 클립보드 호환**: Finder에서 Cmd+C로 복사한 파일을 QuickFolder에 붙여넣기 가능

### Fixed
- **파일명 중복 검사**: 이름 변경 시 동일한 이름의 파일이 존재하면 에러 메시지 표시 (기존 파일 덮어쓰기 방지)

### Changed
- **접힌 카테고리 시각적 약화**: 접힌 섹션의 배경/테두리 제거, 투명도 감소로 펼친 섹션과 시각적 구분 강화

## [1.13.0] - 2026-03-06

### Fixed
- Windows 타이틀바 이중 표시: 커스텀 타이틀바를 macOS에서만 렌더링
- Windows PSB 파일 Space키 미리보기 미동작: Windows에서 내부 모달 미리보기 사용
- .exe 파일 아이콘 비정상 크기: 네이티브 아이콘 대신 Lucide 아이콘으로 대체

### Added
- 미리보기 중 화살표 이동 시 실시간 미리보기 갱신
- 사이드바에 "다운로드" 고정 바로가기 추가

## [1.12.0] - 2026-03-05

### Changed
- (v1.11.0 재릴리스 - 태그 force-push로 인한 업데이터 서명 불일치 수정)

## [1.11.0] - 2026-03-05

### Changed
- **동영상 썸네일 네이티브 API**: ffmpeg 의존성 제거, OS 네이티브 API로 전환
  - macOS: AVFoundation AVAssetImageGenerator로 프레임 추출
  - Windows: Shell IShellItemImageFactory로 썸네일 생성
  - 외부 도구 설치 불필요, 앱 크기 증가 없음

## [1.10.0] - 2026-03-05

### Added
- **Photoshop에서 열기 단축키**: Ctrl+Alt+O (Cmd+Option+O)로 선택된 이미지 파일을 Photoshop에서 열기
  - macOS: /Applications에서 최신 버전 자동 탐색
  - Windows: 레지스트리 + Program Files 폴백 탐색

### Fixed
- **확장자 필터 초기화**: 폴더 이동/탭 전환 시 확장자 필터가 유지되던 문제 수정
- **Windows 클립보드 붙여넣기**: 탐색기에서 복사한 파일을 QuickFolder에 붙여넣기 안 되던 문제 수정
  - OpenClipboard 실패 시 재시도 로직 추가
  - 컨텍스트 메뉴 붙여넣기 버튼 항상 활성화 (OS 클립보드 폴백)

## [1.9.0] - 2026-03-03

### Added
- **컬럼뷰 다중 선택**: Shift+Arrow, Ctrl+Click, Shift+Click으로 다중 파일 선택 지원
- **컬럼뷰 파일 드래그**: 컬럼뷰에서 파일을 OS로 드래그하여 내보내기 가능
- **붙여넣기 중복 확인 다이얼로그**: 같은 이름 파일 존재 시 덮어쓰기 확인 팝업
- **반응형 브레드크럼**: 패널 폭이 좁아질 때 경로 세그먼트 자동 축소

### Fixed
- **macOS 탭 단축키**: Cmd+Alt+W 등 Alt 조합 단축키가 macOS에서 동작하지 않던 문제 수정 (e.key → e.code)
- **컬럼뷰 ← 네비게이션**: 왼쪽 화살표 시 서브 컬럼만 제거되고 선택 포커싱 정상 해제
- **컬럼뷰 초기 선택**: 컬럼뷰 진입 시 첫 번째 항목 자동 선택 및 서브컬럼 표시
- **디테일뷰 드래그 충돌**: 파일 드래그 시 박스 선택이 같이 발동되던 문제 수정
- **붙여넣기 후 포커싱**: 붙여넣기한 파일에 자동 포커스 및 스크롤

## [1.8.2] - 2026-03-03

### Fixed
- **최근 항목 시스템 파일 필터링**: Windows 시스템/임시 파일이 최근 항목에 표시되던 문제 해결
  - 숨김/시스템 속성 파일, *.sys, *.log.tmp, Photoshop 임시 파일 등 제외

## [1.8.1] - 2026-03-03

### Fixed
- **Windows 터미널 팝업 수정**: 폴더 진입·검색 시 콘솔 창이 잠깐 표시되던 문제 해결
  - 모든 Windows `Command` 호출에 `CREATE_NO_WINDOW` 플래그 추가
  - 영향: PowerShell(검색), ffmpeg(동영상 썸네일), cmd(파일 열기)

## [1.8.0] - 2026-03-01

### Added
- **글로벌 파일 검색 (Ctrl+Shift+F)**: 현재 폴더 하위 재귀 탐색으로 파일 검색
  - macOS: Spotlight 인덱스(mdfind) 활용으로 즉시 검색
  - Windows: Windows Search Index(ADODB) 활용으로 빠른 검색
  - 폴백: walkdir 기반 직접 탐색 (max_depth=10)
  - VS Code 스타일 검색 모달, 300ms 디바운스, 키보드 탐색(↑↓/Enter)
  - 파일 선택 시 부모 폴더로 이동 + 해당 파일 자동 선택
- **폴더로 이동 (Ctrl+Shift+G)**: 경로 입력으로 빠른 폴더 이동
  - 입력 경로의 하위 폴더 자동완성 리스트 표시
  - 화살표 키 탐색 시 입력 필드 동기화, Tab으로 하위 뎁스 탐색
  - 클릭으로 선택, 더블클릭 또는 Enter로 이동
- **현재 경로 복사 (Ctrl+Alt+C)**: 선택된 파일/폴더 경로 복사 (미선택 시 현재 폴더 경로)
  - 복사 완료 시 상단 토스트 피드백 (1.5초 페이드인/아웃)

### Changed
- **스크롤바 축소**: 8px → 4px, 기본 투명 + 호버 시에만 표시

## [1.7.2] - 2026-03-01

### Fixed
- **macOS TCC 권한 팝업 매번 반복**: `APPLE_SIGNING_IDENTITY` 미설정으로 앱이 linker-signed만 되어 Hardened Runtime·엔타이틀먼트가 미적용, TCC가 권한을 영구 캐싱하지 못하던 문제 수정
- **PSD 미리보기 원본 해상도**: 스페이스바 미리보기에서 PSD가 항상 썸네일 해상도로 표시되던 문제 수정 (size=0으로 원본 해상도 유지)
- **그리드 뷰 XL 화살표 아래 이동 불가**: cols 계산이 컨테이너 padding·gap을 미반영하여 JS 열 수와 실제 렌더링이 불일치하던 문제 수정
- **탭 변경 후 첫 번째 파일 포커스 누락**: 탭 전환 시 focusedIndex=-1 상태에서 화살표 키가 0번 항목을 건너뛰던 문제 수정

## [1.7.1] - 2026-03-01

### Fixed
- **macOS 보호 폴더 접근 권한 팝업 반복**: 비샌드박스 앱에 샌드박스 전용 entitlements(temporary-exception 등)가 포함되어 TCC가 권한을 영속 캐시하지 않던 문제 수정

## [1.7.0] - 2026-03-01

### Added
- **macOS Finder 스타일 컬럼 뷰**: 파일 탐색기 4번째 뷰 모드로 컬럼 뷰 추가
  - 폴더 선택 시 오른쪽에 새 컬럼 추가, 여러 depth 동시 탐색 가능
  - 파일 선택 시 미리보기 패널 표시 (이미지 썸네일 + 파일 정보)
  - 고정 컬럼 너비(220px), 가로 스크롤 지원
  - 키보드: ↑↓ 컬럼 내 이동, → 폴더 진입, ← 이전 컬럼
- **뷰 모드 전환 단축키**: Ctrl+1~4 (Mac: ⌘+1~4) 로 Grid/Column/List/Detail 전환
- **ViewMode 타입 중앙화**: `types.ts`에 ViewMode 타입 추출, 인라인 반복 제거

### Fixed
- **list/details 뷰 방향키 10단계 점프 버그**: grid 카드 너비 기반 열 수 계산이 list/details 뷰에도 적용되어 ↑↓가 ~10칸씩 건너뛰던 문제 수정

## [1.6.0] - 2026-02-28

### Added
- **OS ↔ 탐색기 파일 드래그 이동**: OS 탐색기에서 QuickFolder로, 또는 반대로 파일을 드래그하여 직접 이동
  - 로컬 ↔ 로컬: 이동(move), 클라우드 스토리지(Google Drive/Dropbox/OneDrive/iCloud) ↔ 로컬: 복사(copy)
  - `Tauri onDragDropEvent` 기반 외부 파일 드롭 수신
- **F2 일괄 이름변경 개선**: 여러 파일 선택 후 F2 → 파일명이 다르면 일괄 이름변경 모달 자동 표시
- **새 폴더 인라인 생성**: Ctrl+Shift+N으로 "새 폴더" 즉시 생성 후 인라인 이름변경 모드 진입
- **비차단 디렉토리 로딩**: 폴더 진입 시 기존 파일 목록을 유지한 채 백그라운드에서 로딩
  - 탭별 entries 캐시로 탭 전환 시 즉시 표시
  - 로딩 중에도 다른 탭 이동, 파일 선택 등 모든 조작 가능

### Changed
- **Rust 커맨드 비동기화**: `get_file_thumbnail`, `get_video_thumbnail`, `get_image_dimensions`, `get_psd_thumbnail`, `list_directory`를 `async fn` + `spawn_blocking`으로 전환
  - 네트워크 파일시스템(Google Drive 등)에서 tokio 워커 스레드 차단 방지
  - UI 응답성 대폭 향상 (썸네일 로딩 중에도 앱 조작 가능)
- **동시성 제한 축소**: 프론트엔드 invoke 큐 12→3, Rust HeavyOpPermit 세마포어 8→3
  - 네트워크 파일시스템 환경에서 과부하 방지
- **macOS 단축키 표시**: 컨텍스트 메뉴·툴팁에서 Ctrl 대신 ⌘ 기호 표시
- **즐겨찾기 패널 단일 열 고정**: 다중 열 masonry 레이아웃 제거, 항상 1열 표시

### Fixed
- **Google Drive 폴더 진입 시 앱 전체 프리즈**: 동기 Rust 커맨드가 tokio 스레드풀 전체를 차단하던 근본 원인 해결
- **다중 선택 우클릭 메뉴 누락**: 여러 파일 선택 후 우클릭 시 "이름 모두 바꾸기" 등 일괄 메뉴가 표시되지 않던 문제 수정
- **사이드바 접기/펼치기 후 레이아웃 깨짐**: 섹션이 2열로 표시되던 문제 수정

## [1.5.0] - 2026-02-28

### Added
- **Shift+방향키 범위 선택**: 앵커 기반 확장/축소 범위 선택
- **동일 파일명(다른 확장자) 일괄 이름변경**: F2로 같은 이름의 여러 확장자 파일을 한 번에 변경
- **클립보드 이미지 붙여넣기**: 외부 앱에서 복사한 이미지 데이터를 PNG 파일로 저장

### Fixed
- **외부 파일 수정 시 썸네일 자동 갱신**: entry.modified 의존성 추가

## [1.4.2] - 2026-02-27

### Added
- **OS 클립보드 통합**: Ctrl+C로 복사한 파일을 Finder/탐색기/Google Drive에서 Ctrl+V로 붙여넣기 가능 (양방향)
- **박스 드래그 선택**: 빈 영역에서 드래그하여 여러 파일 선택 (Ctrl+드래그로 추가 선택)
- **기술 문서 전면 업데이트**: project_documentation.md를 v1.4.2 기준으로 재작성

### Fixed
- **F2 이름변경 후 Enter 폴더 진입 방지**: 이름변경 확정(Enter) 시 폴더에 진입하지 않도록 이벤트 전파 차단
- **이름변경 후 선택 유지**: F2 이름변경 완료 후 변경된 파일이 선택 상태 유지
- **분할 화면 클립보드 공유**: 분할 뷰에서 패널 간 복사/붙여넣기가 정상 동작하도록 클립보드 상태 공유
- **키보드-마우스 포커스 동기화**: 마우스 클릭 후 키보드 방향키가 클릭한 위치에서 시작
- **터치패드 썸네일 크기 조정 차단**: 터치패드 스크롤로 인한 의도치 않은 썸네일 크기 변경 완전 차단

## [1.4.1] - 2026-02-27

### Fixed
- **창 포커스 깜빡임 방지**: 다른 앱에서 돌아올 때 불필요한 리렌더링 제거 (파일 변경 감지 후 조건부 갱신)

## [1.4.0] - 2026-02-26

### Added
- **Ctrl+W 탭 닫기**: 현재 탭 닫기 단축키 추가
- **Ctrl+Alt+W 다른 탭 모두 닫기**: 현재 탭만 남기고 나머지 탭 일괄 닫기
- **같은 폴더 내 파일 복사**: Ctrl+C/V로 같은 폴더 내 복사 시 "(복사)" 접미사 자동 추가

### Changed
- **드래그앤드롭 전면 재설계**: 드래그 중 아이템 위치 고정, 파란색 인디케이터 라인만 표시, 드롭 시 즉시 이동
- **세션↔즐겨찾기 드래그 분리**: 세션 드래그 시 즐겨찾기가 반응하지 않도록 충돌 감지 분리
- **빈 카테고리 드롭 허용**: 즐겨찾기를 빈 카테고리로 드래그하여 이동 가능

### Fixed
- **스페이스바 미리보기 토글**: 열린 미리보기가 스페이스바로 정상 닫힘 (깜빡임 버그 수정)
- **접힌 카테고리 드롭 버그**: 접힌 카테고리 사이에서 즐겨찾기가 잘못된 위치로 이동하던 문제 수정
- **네이티브 아이콘 복원**: .psd, .ai 등 기존 정상 표시되던 네이티브 아이콘 복원
- **아이콘 폴백 범위 축소**: .md, .json, .sh만 lucide 아이콘 폴백 (나머지는 OS 네이티브 유지)

## [1.3.1] - 2026-02-26

### Added
- **스페이스바 미리보기 토글**: 스페이스바로 미리보기 열기/닫기 전환 가능

### Changed
- **터치패드 핀치 줌 방지**: macOS 터치패드 핀치 제스처로 의도치 않은 썸네일 확대/축소 차단

## [1.3.0] - 2026-02-26

### Added
- **확장자별 전용 아이콘**: .gslides, .pdf, .ai, .exe, .unitypackage, .md 파일에 고유 아이콘 및 색상 표시
- **Google Workspace 파일 분류**: .gslides, .gdoc, .gsheet → Document 타입 분류
- **Unity 패키지 분류**: .unitypackage → Archive 타입 분류

### Changed
- **Windows 폴더 진입 단축키**: Ctrl+↓ → Alt+↓ 로 변경 (macOS Cmd+↓ 유지)
- **아이콘 시스템 리팩토링**: PSD 전용 분기를 확장자 기반 매핑 시스템으로 일반화

## [1.2.9] - 2026-02-25

### Added
- **탭 드래그 교차 패널 이동**: 분할 뷰에서 탭을 드래그하여 다른 패널로 이동
  - 마우스 기반 드래그 (Tauri WebView 호환, HTML5 Drag API 미사용)
  - 드래그 고스트 UI, 탭 사이 삽입 인디케이터, 패널 하이라이트 피드백
  - 같은 패널 내 탭 순서 변경 지원
  - 모든 탭 이동 시 자동으로 single 모드 전환
- **라이트모드 카테고리 색상 프리셋**: 진한 색상 12종 추가 (블랙, 차콜, 다크 레드 등)
- **PSD 파일 전용 아이콘**: FileImage 아이콘 + Adobe 퍼플 색상 표시
- **분할 뷰 토글 양쪽 패널 표시**: 두 번째 패널에서도 분할 모드 전환 가능

### Changed
- **썸네일 동시성 제한 완화**: 프론트엔드 큐 6→12, Rust 세마포어 4→8
- **Windows 시스템 파일 필터 개선**: desktop.ini, Thumbs.db, ntuser.dat 정확 매치

## [1.2.8] - 2026-02-25

### Changed
- **PSD 썸네일 그리드 제거**: 대량 PSD 파일이 PNG 썸네일 로딩을 차단하는 성능 문제 해결
- **PSD/이미지 우클릭 미리보기**: 컨텍스트 메뉴에서 "미리보기" 선택 시 800px 해상도 모달 표시

### Fixed
- **대량 이미지 파일 스크롤 시 앱 크래시**: 프론트엔드+Rust 이중 동시성 제한
  - 프론트엔드: invoke 큐 (동시 3개, 대기 최대 20개, 초과 시 오래된 요청 자동 취소)
  - Rust 백엔드: HeavyOpPermit 세마포어 (동시 2개) + catch_unwind 패닉 방지
  - 줌 변경·디렉토리 이동 시 대기 큐 전체 취소
  - PSD 규격 조회: 전체 파일 로드 → 헤더 26바이트만 읽기로 최적화

## [1.2.5] - 2026-02-25

### Fixed
- **Windows 시스템 아이콘 뿌옇게 표시**: `SHGetFileInfoW`(32x32) → `SHGetImageList` + `SHIL_JUMBO`(256x256) 고해상도 추출로 변경
  - COM vtable 직접 호출로 `IImageList::GetIcon` 사용, 폴백 체인: 256x256 → 48x48 → 32x32
  - vtable 인덱스 수정 (Remove(9) → GetIcon(10))

## [1.2.3] - 2026-02-25

### Fixed
- **시스템 아이콘 확대 시 뿌옇게 표시**: 고정 해상도(128px)로 아이콘 요청 후 CSS 축소 방식으로 변경, 확대해도 항상 선명
- **빠른 스크롤 줌 시 앱 종료**: 썸네일 재요청에 300ms 디바운스 추가, Rust 백엔드 과부하 방지

## [1.2.2] - 2026-02-25

### Fixed
- **Ctrl+마우스 휠 썸네일 확대/축소 미작동**: gridRef 타이밍 문제 해결 (window 레벨 리스너로 변경)
- **썸네일 확대 시 이미지 뿌옇게 표시**: thumbnailSize 변경 시 기존 썸네일 리셋 후 새 해상도로 재요청

## [1.2.1] - 2026-02-25

### Fixed
- **Windows 네이티브 아이콘 미적용 수정**: Windows Shell API(`SHGetFileInfoW`) 기반 파일/폴더 아이콘 추출 구현
  - BGRA→RGBA 변환, 구형 아이콘 알파 채널 호환 처리, GDI SelectObject 추가
  - `catch_unwind`로 GDI 패닉 방지
- **Windows 앱 시작 후 종료 문제 수정**:
  - `DRAG_IMAGE` canvas 2D context null 가드 추가 (WebView2 호환)
  - `assetProtocol.enable: true` 설정 + `protocol-asset` feature 추가

## [1.2.0] - 2026-02-25

### Added
- **탐색기 분할 뷰**: 2분할(수평/수직) 레이아웃으로 파일 동시 탐색
  - 내비게이션 바에 분할 모드 토글 버튼 추가
  - 각 패널 독립 탐색·탭·설정 (instanceId 기반 localStorage 분리)
  - 패널 간 파일 드래그 이동 지원
- **파일 드래그 → 폴더 이동**: 파일을 폴더 카드 위에 드롭하여 이동
  - 내부 드래그 + OS 드래그 통합 (창 가장자리에서 OS 드래그 전환)
  - 드래그 고스트 UI: 파일 아이콘 + 이름 + 다중 선택 뱃지
  - 드롭 대상 폴더 하이라이트 피드백
- **파일 복제 (Ctrl+D)**: 선택 파일을 같은 위치에 "(복사)" 접미사로 복제
- **파일명 검색 (Ctrl+F)**: 현재 디렉토리 내 파일명 실시간 필터링
- **파일 확장자 필터**: 내비게이션 바 드롭다운에서 확장자별 필터링
- **Ctrl+마우스 휠 썸네일 확대/축소**: 트랙패드 핀치 제스처 지원
- **동영상 썸네일**: ffmpeg 기반 비디오 프레임 추출 (미설치 시 아이콘 폴백)
- **동영상 미리보기 플레이어**: 더블클릭 또는 Space로 내장 비디오 재생
- **ZIP 압축**: 우클릭 메뉴에서 선택 파일 ZIP 압축
- **OS 네이티브 파일 아이콘**: macOS NSWorkspace 기반 확장자별 아이콘
  - 그리드·리스트·세부정보 뷰 + 즐겨찾기 사이드바 적용
  - 확장자별 공유 캐시로 Rust 호출 최소화
- **시스템 탐색기 테마**: macOS/Windows 라이트·다크 4종 프리셋 추가
  - OS + 다크모드 자동 감지로 초기 테마 자동 선택

### Changed
- **잘라내기(Ctrl+X) 시각적 피드백**: 잘라낸 파일 반투명(40%) 표시, ESC로 해제
- **파일 호버 툴팁 개선**: 파일명·크기·수정일·유형·해상도 정보 표시
- **카테고리 간격 축소**: 헤더·본문 패딩, 폰트 크기, 아이콘 축소
- **macOS 삭제 키 지원**: Backspace(⌫)로도 파일 삭제 가능

### Fixed
- **즐겨찾기 삭제 확인 팝업 누락**: 삭제 시 확인 다이얼로그 추가
- **신규 파일 자동 갱신**: 창 포커스 복귀 시 디렉토리 자동 새로고침
- **분할 뷰 패널 간 드래그 이동**: useInternalDragDrop 동기 리스너 등록으로 근본 수정

### Removed
- 컨텍스트 메뉴에서 "VS Code로 열기", "터미널에서 열기" 항목 제거

## [1.1.0] - 2026-02-22

### Added
- **통합 파일 탐색기**: 앱 우측 패널에 전용 파일 탐색기 내장
  - 그리드·리스트·세부정보 3가지 뷰 모드
  - 이미지·PSD 썸네일 자동 로딩 (Rust 백엔드 + 디스크 캐시)
  - 탭 방식 다중 탐색: 탭 고정(pin), 탭 이름 수정, 탭 히스토리
  - 키보드 단축키: Alt+←/→ (뒤로/앞으로), F2 (이름 변경), Delete (삭제) 등
  - 정렬 기준별 파일 형식 구분선 표시 (이름·크기·날짜·형식)
  - 파일 다중 선택 (Ctrl/Shift 클릭)
  - 인라인 이름 변경, 복사·이동·삭제·새 폴더 생성
  - 우클릭 컨텍스트 메뉴 (뷰포트 안전 포탈 렌더링)
  - 즐겨찾기 패널과 연동: 즐겨찾기 항목 클릭 시 탐색기 열기
- **OS로 파일 드래그 내보내기**: 파일·폴더를 외부 앱으로 드래그 (`tauri-plugin-drag`)
  - 다중 파일 드래그 지원
  - 캔버스 기반 커스텀 드래그 아이콘
- **외부 폴더 드래그 등록 개선**: 폴더만 즐겨찾기 등록 가능 (`is_directory` 커맨드)
  - 바운딩 렉트 기반 카테고리 감지 (DPR 보정 포함)

### Changed
- **App.tsx 대규모 리팩토링** (2,044줄 → ~900줄)
  - `hooks/useThemeManagement.ts`: 테마/색상/줌 로직 분리
  - `hooks/useCategoryManagement.ts`: 카테고리·즐겨찾기 CRUD 분리
  - `hooks/useWindowState.ts`: 창 위치·크기 저장/복원 분리
  - `hooks/useTauriDragDrop.ts`: OS 드래그앤드롭 리스너 분리
  - `hooks/useAutoUpdate.ts`: 자동 업데이트 로직 분리
- **파일 탐색기 공유 훅 추출**
  - `components/FileExplorer/hooks/useDragToOS.ts`
  - `components/FileExplorer/hooks/useRenameInput.ts`
- **성능 최적화**: React.memo, useCallback, useMemo 전면 적용
- **Rust FileType enum 도입**: `file_type: String` → `FileType` enum (타입 안전성 강화)
- **이미지 썸네일 디스크 캐시**: `app_cache_dir/img_thumbnails/` (PSD와 동일 패턴)
- **ThemeVars 타입 중앙화**: `types.ts`로 통합, 중복 제거
- **드롭다운 메뉴 포탈 렌더링**: `createPortal`로 뷰포트 클리핑 방지

### Removed
- 박스 드래그 선택 기능 제거 (비기능 코드)
- PSD 수동 토글 버튼 제거 (자동 로딩으로 대체)
- 백엔드 중복 정렬 제거 (프론트엔드 단일 정렬)

## [1.0.11] - 2026-02-18

### Changed
- 자동 업데이트 시스템 테스트를 위한 버전 업데이트

## [1.0.10] - 2026-02-18

### Fixed
- updater 플랫폼 키 불일치 수정: darwin-universal 오버라이드 제거
  - tauri-action이 darwin-aarch64/darwin-x86_64로 등록하므로 기본 타겟 사용

## [1.0.9] - 2026-02-18

### Changed
- 자동 업데이트 시스템 테스트를 위한 버전 업데이트

## [1.0.8] - 2026-02-18

### Fixed
- macOS 업데이터 아티팩트 미생성 문제 해결
  - `bundle.targets`에 `"app"` 추가 (.app.tar.gz 생성에 필수)
  - updater 플러그인에 `darwin-universal` 타겟 명시 (latest.json 플랫폼 키 매칭)

## [1.0.7] - 2026-02-18

### Changed
- 자동 업데이트 시스템 테스트를 위한 버전 업데이트

## [1.0.6] - 2026-02-18

### Fixed
- 자동 업데이트 시스템 근본 문제 해결
  - `createUpdaterArtifacts: true` 설정 추가 (.app.tar.gz, .sig 파일 생성)
  - updater endpoint를 tauri-action 자동 생성 latest.json으로 변경
  - 환경변수 이름을 Tauri v2 공식 명칭으로 수정
  - Draft → Published release로 변경하여 공개 URL 보장
  - 커스텀 update-json job 제거 (tauri-action 내장 기능 활용)

## [1.0.5] - 2026-02-17

### Fixed
- 업데이트 모달에서 현재 버전이 하드코딩("1.0.1")되어 있던 문제를 Tauri API를 통해 동적으로 가져오도록 수정

## [1.0.4] - 2026-02-17

### Fixed
- tauri-action 최신 버전으로 업데이트 (v0 → v0.5)
- 서명 환경변수 이름 수정 (TAURI_PRIVATE_KEY, TAURI_KEY_PASSWORD)
- 업데이트 기능 완전 수정

## [1.0.3] - 2026-02-17

### Fixed
- 서명 검증 임시 비활성화 (테스트용)
- 업데이트 알림 문제 해결

## [1.0.2] - 2026-02-17

### Added
- 자동 업데이트 확인 모달 UI 추가
- CHANGELOG 기반 변경사항 표시 기능

### Changed
- 업데이트 체크 로직 개선

## [1.0.1] - 2026-02-17

### Fixed
- updater endpoint URL 형식 오류 수정
- macOS에서 앱 실행 실패 문제 해결

## [1.0.0] - 2026-02-17

### Added
- 초기 릴리스
- 폴더 바로가기 관리 기능
- 카테고리별 폴더 정리 기능
- 드래그 앤 드롭 지원
- 다크 테마 및 커스텀 색상 지원
- GitHub Actions 자동 빌드 시스템
- 자동 업데이트 시스템 구현
