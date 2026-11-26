#!/usr/bin/env node
/**
 * QuickFolder 공식 웹사이트 정적 HTML 빌더
 * - 한국어(/ko/) · 영문(/en/ 및 루트 /) 정적 HTML 생성
 * - 언어별 전용 Open Graph / Twitter Card 메타태그 및 hreflang 자동 주입
 * - 실행: node scripts/build-site.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SITE_DIR = path.join(ROOT, 'site');
const PKG = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));

const VERSION = `v${PKG.version}`;
const BASE_URL = 'https://zzamjak-cloud.github.io/quick-folder';
const REPO_URL = 'https://github.com/zzamjak-cloud/quick-folder';
const RELEASES_URL = `${REPO_URL}/releases/latest`;
const MAC_INSTALL_CMD = `curl -fsSL ${REPO_URL}/releases/latest/download/install.sh | sh`;

const CONTENT = {
  ko: {
    lang: 'ko',
    locale: 'ko_KR',
    altLocale: 'en_US',
    pageTitle: 'QuickFolder — 크리에이터와 AI 에이전트를 위한 초경량 데스크톱 파일 워크스페이스',
    metaDesc:
      '카테고리별 폴더 즐겨찾기, 분할 탐색기, 압축파일 바로 탐색부터 로컬 AI 배경 제거·픽셀화·노멀맵·비디오 편집, 그리고 폴더 우클릭 Claude Code / Gemini CLI 에이전트(MCP 17종)까지. Tauri 2 + Rust 오픈소스 데스크톱 앱.',
    ogTitle: 'QuickFolder — 파일 탐색기를 넘어, 크리에이터와 AI를 잇는 워크스페이스',
    ogDesc:
      '~4MB Rust 네이티브 속도 · 분할 뷰 & ZIP 내부 탐색 · 로컬 AI 누끼 & 픽셀화 · 폴더 우클릭 AI 에이전트(MCP 17종 도구). macOS & Windows 무료 오픈소스.',
    ogImage: `${BASE_URL}/assets/og-ko.png`,
    canonical: `${BASE_URL}/ko/`,
    skipToMain: '본문으로 건너뛰기',
    nav: {
      features: '핵심 기능',
      ai: 'AI · MCP',
      manual: '사용 설명서',
      compare: '비교',
      download: '다운로드',
      github: 'GitHub',
    },
    hero: {
      eyebrow: `최신 ${VERSION} · Tauri 2 + Rust · macOS & Windows 무료 오픈소스`,
      titlePrefix: '탐색기를 넘어, 크리에이터와 AI를 잇는 ',
      titleAccent: '데스크톱 워크스페이스',
      subtitle:
        '카테고리 폴더 즐겨찾기, 2분할 탐색기, 압축 풀지 않고 바로 탐색하기는 기본. 로컬 AI 배경 제거·픽셀화·노멀맵·FFmpeg 편집, 그리고 폴더 우클릭 Claude Code · Gemini CLI 에이전트(MCP 17종 도구)까지 단 하나의 초경량 네이티브 앱에 담았습니다.',
      ctaMac: 'macOS 다운로드',
      ctaMacSub: 'universal .dmg',
      ctaWin: 'Windows 다운로드',
      ctaWinSub: 'x64 setup .exe',
      ctaSecondary: 'GitHub 저장소',
      installLabel: 'macOS 원라인 설치',
      copy: '복사',
      playLabel: '⏸ 일시정지',
      chapters: [
        { sec: 0, label: '01. 분할 탐색기 & 압축 탐색' },
        { sec: 4, label: '02. 폴더 우클릭 AI 에이전트' },
        { sec: 8, label: '03. AI 배경 제거 & 픽셀화' },
        { sec: 12, label: '04. Diff 비교 & 노멀맵 생성' },
      ],
      videoAlt: 'QuickFolder 핵심 기능 16초 종합 데모 영상',
    },
    stats: [
      { value: '~4 MB', label: 'Electron 대비 96% 가벼운 Tauri 2 + Rust 네이티브' },
      { value: '17 Tools', label: 'Claude · Gemini · Cursor · Codex용 내장 MCP 도구' },
      { value: '11 Languages', label: '한국어·영어·일본어 등 11개 언어 기본 지원' },
      { value: '100% Local', label: '클라우드 업로드 없는 온디바이스 처리 · GPL-3.0 오픈소스' },
    ],
    showcaseHeader: {
      kicker: 'Core Capabilities',
      title: '매일 반복되는 파일·에셋·AI 작업을 한 화면에서 끝내세요',
      desc: '여러 앱을 오가며 시간을 낭비하지 마세요. 탐색, 변환, 비교, AI 자동화가 모두 폴더 안에서 즉시 실행됩니다.',
    },
    mediaUi: {
      gif: 'GIF 데모',
      still: '고해상도 스틸',
      zoom: '확대',
      close: '닫기',
    },
    showcases: [
      {
        id: 'explorer',
        reverse: false,
        tagClass: 'tag-blue',
        tag: '01 · 초고속 워크스페이스',
        title: '카테고리 즐겨찾기, 2분할 뷰, 그리고 압축파일을 폴더처럼 탐색',
        desc: '자주 쓰는 프로젝트 폴더를 색상별 카테고리로 정리하고, 다중 탭·고정 탭과 좌우/상하 분할 뷰로 파일을 번개처럼 이동하세요. ZIP·7z·RAR·TAR 압축파일은 풀지 않고 반대편 패널에서 바로 열어 필요한 파일만 드래그해 꺼낼 수 있습니다.',
        bullets: [
          '<strong>압축 내부 가상 탐색:</strong> ZIP·7z·RAR 및 중첩 압축까지 풀지 않고 탐색, 드래그만으로 즉시 꺼내기',
          '<strong>강력한 파일 조작:</strong> Ctrl+Z 최대 10단계 실행취소, 중복 파일 해시 스캔(xxh3), 스마트 폴더 병합',
          '<strong>OS & 클라우드 완벽 통합:</strong> 외부 앱 드래그 내보내기, Google Drive 오프라인 동기화 및 스마트 복사',
        ],
        chips: ['Split View', 'Pinned Tabs', 'ZIP/7z/RAR Browse', 'Ctrl+Z Undo', 'Smart Merge'],
        mediaTitle: '분할 뷰 & 압축파일 가상 탐색 데모',
        gifSrc: 'assets/demo-explorer-ko.gif',
        stillSrc: 'assets/explorer-split-ko.png',
        alt: 'QuickFolder 카테고리 사이드바, 2분할 파일 탐색기 및 압축파일 내부 탐색 화면',
      },
      {
        id: 'ai-agent',
        reverse: true,
        tagClass: 'tag-purple',
        tag: '02 · AI 에이전트 연동 (MCP)',
        title: '폴더 우클릭 한 번으로 AI 에이전트에게 자연어 작업 지시',
        desc: '터미널 설정을 직접 만질 필요 없이 설정 화면에서 버튼 하나로 MCP 서버를 등록하세요. 폴더나 파일을 우클릭해 “AI Agent 요청하기”를 열면 Claude Code, Gemini CLI, Codex CLI가 QuickFolder의 17개 Rust 도구를 직접 호출해 일괄 작업을 수행합니다.',
        bullets: [
          '<strong>폴더 단위 샌드박스 봉쇄:</strong> 허용 루트(<code>QF_MCP_ROOTS</code>) 밖은 Rust 레벨에서 원천 차단',
          '<strong>파괴적 작업 안전 게이트:</strong> 이동·삭제·병합은 <code>confirm</code> 확인 전까지 계획만 반환, 영구 삭제 미노출',
          '<strong>실시간 스트리밍 & CLI 동시 제공:</strong> 진행 로그·도구 호출을 앱 안에서 바로 보고, <code>qf</code> 배치 CLI도 함께 배포',
        ],
        chips: ['Claude Code', 'Gemini CLI', 'Cursor', 'Claude Desktop', 'Codex CLI'],
        mediaTitle: '폴더 우클릭 AI Agent 요청하기 실시간 스트리밍',
        gifSrc: 'assets/demo-ai-agent-ko.gif',
        stillSrc: 'assets/ai-agent-ko.png',
        alt: 'QuickFolder에서 폴더 우클릭으로 Claude Code AI 에이전트에게 픽셀화 및 중복 스캔을 요청하는 화면',
      },
      {
        id: 'ai-studio',
        reverse: false,
        tagClass: 'tag-emerald',
        tag: '03 · AI 이미지 · 픽셀 · 미디어 스튜디오',
        title: '포토샵 없이 끝내는 로컬 AI 배경 제거 & 정밀 픽셀화 엔진',
        desc: '복잡한 사진·일러스트 배경은 온디바이스 ONNX AI(ISNet·ISNet Anime·BiRefNet)로 깔끔하게 분리하고, AI 생성 이미지의 흐릿한 도트 경계는 위상 감지·코어 최빈색·알파 이진화 픽셀화 엔진으로 48ms 만에 칼같이 정돈합니다.',
        bullets: [
          '<strong>로컬 AI 배경 제거 (무료·상업 가능):</strong> 색 번짐 제거·경계 보정 슬라이더 즉시 반영, 추론 캐시 지원',
          '<strong>미리보기 = 저장 결과 픽셀화:</strong> 1:1 100% 줌/패닝, 원본 크기 유지 및 정수배 확대로 뭉개짐 제로',
          '<strong>FFmpeg 비디오·GIF·PDF 툴킷:</strong> 동영상 압축·트림·컷·이어붙이기, MP4↔GIF 변환, 순수 Rust PDF 압축',
        ],
        chips: ['ONNX BiRefNet / ISNet', 'Phase-Aware Pixelate', 'FFmpeg Video/GIF', 'Pure Rust PDF'],
        mediaTitle: 'AI 배경 제거 & 픽셀화 스튜디오 데모',
        gifSrc: 'assets/demo-studio-ko.gif',
        stillSrc: 'assets/ai-studio-ko.png',
        alt: 'QuickFolder 내장 AI 배경 제거(BiRefNet) 및 위상 감지 픽셀화 실시간 미리보기 화면',
      },
      {
        id: 'preview-toolkit',
        reverse: true,
        tagClass: 'tag-amber',
        tag: '04 · 만능 미리보기 & 게임·개발자 툴킷',
        title: 'Space 한 번으로 모든 포맷 미리보기, Diff 비교, 노멀맵까지',
        desc: 'PSD, 3D 모델(.fbx/.obj), HWP, PDF, 폰트(.ttf/.otf), JSON 트리, 코드 하이라이팅까지 스페이스바 하나로 즉시 확인하세요. 파일 2개를 골라 Git 없이 줄 단위 Diff를 비교하고, 게임 개발용 스프라이트 시트 패킹과 타일링 노멀맵도 바로 뽑아냅니다.',
        bullets: [
          '<strong>Git 없는 즉시 Diff 뷰어:</strong> 텍스트·코드·마크다운 파일 2개 선택 후 <code>Space</code>로 나란히 비교',
          '<strong>게임 아트 파이프라인 내장:</strong> 스프라이트 시트 패킹/언패킹, 이음새 없는 타일링 노멀·오클루전 맵(MapMaker)',
          '<strong>문서·폰트·드로잉 유틸:</strong> TipTap 마크다운 편집기, 이미지 위 드로잉 주석 저장, 폰트 미리보기 & 병합',
        ],
        chips: ['Space Quick Preview', '2-File Diff', '3D / PSD / HWP', 'Sprite Sheet', 'Normal Map'],
        mediaTitle: '2파일 Diff 비교 & 타일링 노멀맵 생성 데모',
        gifSrc: 'assets/demo-preview-ko.gif',
        stillSrc: 'assets/preview-toolkit-ko.png',
        alt: 'QuickFolder 줄 단위 Diff 뷰어 및 MapMaker 노멀맵 실시간 미리보기 화면',
      },
    ],
    mcpBanner: {
      title: '17개 네이티브 Rust 도구 — AI 에이전트의 손과 발이 되는 파일 엔진',
      desc: '별도 GUI 없이 멀티코어로 동작하는 qf-mcp 서버와 배치 도구 qf가 앱에 기본 번들되어 있습니다. 설정에서 허용 폴더만 고르고 클릭 한 번이면 연동 끝!',
      clients: ['Claude Code', 'Claude Desktop', 'Cursor', 'Gemini CLI', 'Codex CLI'],
      groups: [
        {
          title: '🔍 조회 & 분석 (7)',
          tools: ['qf_info', 'qf_list_directory', 'qf_search_files', 'qf_find_duplicates', 'qf_image_info', 'qf_folder_size', 'qf_extract_text (HWP)'],
        },
        {
          title: '⚡ 생성 & 일괄 변환 (6)',
          tools: ['qf_image_batch (AI 누끼/픽셀/리사이즈)', 'qf_maps (노멀/AO)', 'qf_sprite_sheet', 'qf_video (FFmpeg)', 'qf_pdf_compress', 'qf_archive'],
        },
        {
          title: '🛡️ 안전 게이트 조작 (4)',
          tools: ['qf_file_ops (confirm)', 'qf_delete (휴지통 전용)', 'qf_folder_merge (충돌 분석)', 'qf_restore_trash (루트 검증)'],
        },
      ],
      cliLabel: '배치 CLI (qf) 예시 — CI · 자동화 스크립트에서도 그대로',
      cliCode: `# 폴더 내 게임 에셋 일괄 8px 32색 픽셀화 (멀티코어 병렬)
qf image pixelate ~/GameAssets --pixel-size 8 --max-colors 32 -r

# 다운로드 폴더 중복 파일 JSON 리포트
qf --json duplicates ~/Downloads

# Claude Code에 허용 폴더 지정 후 원클릭 MCP 등록
qf mcp install --client claude-code --root ~/Pictures --root ~/Projects`,
    },
    bentoHeader: {
      kicker: 'Built For Daily Craft',
      title: '세심한 디테일이 매일의 작업 속도를 바꿉니다',
      desc: '작은 편의 기능 하나까지 현업 크리에이터와 개발자의 실제 워크플로우에서 다듬어졌습니다.',
    },
    bento: {
      themesTitle: '10종 테마 프리셋 + 커스텀 강조색',
      themesDesc: 'macOS·Windows 네이티브 라이트/다크부터 Navy, Graphite, Forest, Purple까지. 아래 버튼을 눌러 QuickFolder의 실제 테마를 바로 체험해 보세요.',
      themePresets: [
        { id: 'navy', label: 'Navy', color: '#3b82f6' },
        { id: 'graphite', label: 'Graphite', color: '#22c55e' },
        { id: 'slate', label: 'Slate', color: '#a855f7' },
        { id: 'purple', label: 'Purple', color: '#ec4899' },
        { id: 'forest', label: 'Forest', color: '#10b981' },
        { id: 'macos-dark', label: 'macOS Dark', color: '#0a84ff' },
        { id: 'macos-light', label: 'macOS Light', color: '#007aff' },
      ],
      miniFiles: ['hero_cat.png', 'tile_norm.png', 'level_v2.zip'],
      shortcutsTitle: '키보드 중심 초고속 조작',
      shortcutsDesc: '마우스에 손을 올리지 않고도 탐색, 범위 선택, 미리보기, 픽셀화·압축, 실행취소까지 매끄럽게 이어집니다.',
      shortcuts: [
        { keys: 'Space', label: '만능 미리보기 / 2파일 Diff' },
        { keys: 'Ctrl+Z', label: '실행취소 (최대 10단계)' },
        { keys: 'Ctrl+Shift+P', label: '픽셀화 / 비디오 압축' },
        { keys: 'Ctrl+F', label: '글로벌 즉시 검색' },
        { keys: 'Ctrl+T / W', label: '탭 열기 · 닫기' },
      ],
      cards: [
        {
          icon: '☁️',
          title: 'Google Drive & 클라우드 스마트 대응',
          desc: '클라우드 ↔ 로컬 드래그 시 자동으로 복사로 전환하고, 미동기화 클라우드 파일도 UI를 멈추지 않고 안전하게 처리합니다.',
        },
        {
          icon: '🖼️',
          title: '네이티브 썸네일 & 클립보드 이미지 복사',
          desc: '이미지·PSD·동영상 썸네일을 디스크 캐시로 즉시 띄우고, 이미지 복사 시 파일 참조와 이미지 데이터를 함께 넣어 메신저·편집기에 바로 붙여넣습니다.',
        },
        {
          icon: '🔄',
          title: '서명 검증 자동 업데이트 & 터미널 프리셋',
          desc: 'minisign 서명 검증 기반 인앱 자동 업데이트를 지원하며, 폴더 우클릭에서 원하는 터미널 프리셋이나 외부 앱으로 바로 열 수 있습니다.',
        },
      ],
    },
    compareHeader: {
      kicker: 'Why QuickFolder',
      title: '기본 탐색기나 무거운 Electron 앱과 무엇이 다른가요?',
      desc: '네이티브 Rust 성능과 올인원 크리에이터·AI 도구를 단 4MB대에 담았습니다.',
    },
    compare: {
      headers: ['항목', 'OS 기본 탐색기', '일반 Electron 매니저', 'QuickFolder (Tauri 2 + Rust)'],
      rows: [
        ['설치 파일 크기', 'OS 내장', '~100 MB+', '~3.7 – 5 MB (96% 경량)'],
        ['분할 뷰 · 고정 탭 · 카테고리', '제한적', '일부 지원', '카테고리 DnD + 2분할 + 고정 탭 기본'],
        ['압축파일 내부 탐색', '풀어야 확인 가능', '플러그인 필요', 'ZIP·7z·RAR 풀지 않고 탐색 & 드래그 꺼내기'],
        ['이미지·AI 누끼·픽셀화·비디오', '미지원 (외부 앱 필요)', '미지원', 'ONNX AI 누끼 · 픽셀화 · 노멀맵 · FFmpeg 내장'],
        ['AI 에이전트 연동 (MCP)', '미지원', '미지원', '폴더 우클릭 AI 요청 + 17개 MCP 도구 + 샌드박스'],
        ['가격 · 라이선스', 'OS 종속', '유료 구독 다수', '100% 무료 · 오픈소스 (GPL-3.0)'],
      ],
    },
    download: {
      title: '지금 QuickFolder를 무료로 시작하세요',
      desc: 'macOS (Apple Silicon & Intel 통합 바이너리)와 Windows (x64)를 모두 지원합니다. 최초 설치 이후에는 앱 안에서 자동으로 최신 버전을 받아볼 수 있습니다.',
      macTitle: 'macOS (Universal)',
      macBadge: '원라인 설치 권장',
      macNote: '터미널에 한 줄만 붙여넣으면 Gatekeeper 경고 없이 바로 설치되고 실행됩니다.',
      macBtnDmg: 'DMG 직접 다운로드',
      winTitle: 'Windows (64-bit)',
      winBadge: 'NSIS 인스톨러',
      winNote: '빠른 설치 파일(.exe)을 실행하세요. SmartScreen 안내 시 "추가 정보 → 실행"을 누르면 됩니다.',
      winBtnExe: 'Windows 설치 파일 (.exe)',
      allReleases: '전체 릴리스 & CLI(qf) 보기',
      shareLabel: '마음에 드셨다면 X나 LinkedIn에 공유해 주세요:',
      shareX: 'X(Twitter)에 공유',
      shareLinkedIn: 'LinkedIn에 공유',
      shareText:
        '탐색기를 넘어 크리에이터와 AI를 잇는 초경량 오픈소스 데스크톱 워크스페이스 QuickFolder! 분할 탐색기·압축 내부 탐색·로컬 AI 배경제거·픽셀화·폴더 우클릭 Claude/Gemini MCP 에이전트까지 ~4MB Rust 앱 하나로.',
    },
    faqs: [
      {
        q: 'AI 배경 제거를 쓰면 내 사진이 외부 서버로 업로드되나요?',
        a: '아니요. 100% 온디바이스 로컬 추론입니다. 최초 1회 공식 배포처에서 ONNX Runtime과 상업 사용 가능한 오픈 모델(ISNet / BiRefNet)을 sha256 검증 후 내려받으며, 이후 모든 처리는 인터넷 없이 내 PC에서 실행됩니다.',
      },
      {
        q: 'AI 에이전트(MCP) 연동 시 내 PC 전체 파일에 접근하는 건 아닌가요?',
        a: '안전하게 봉쇄됩니다. 설정에서 명시적으로 추가한 허용 폴더(<code>QF_MCP_ROOTS</code>) 밖은 Rust 백엔드에서 심볼릭 링크·<code>..</code> 경로까지 해소해 차단하며, 폴더 우클릭 요청 시에는 그 폴더 하나로 범위를 더 축소합니다. 또한 이동·삭제·병합은 확인 게이트를 거치며 영구 삭제는 도구로 노출하지 않습니다.',
      },
      {
        q: 'macOS / Windows 최초 설치 시 보안 경고가 뜨는 이유는 무엇인가요?',
        a: 'QuickFolder는 무료 오픈소스 프로젝트로 유료 코드 서명 인증서 없이 배포됩니다. macOS에서는 위 원라인 설치 명령(<code>curl ... | sh</code>)을 사용하면 Gatekeeper 경고 없이 설치되며, 최초 1회 설치 이후의 모든 자동 업데이트는 minisign 암호화 서명으로 검증되어 경고 없이 진행됩니다.',
      },
      {
        q: '회사나 상업 프로젝트에서 무료로 사용해도 되나요?',
        a: '네! QuickFolder는 GNU GPL v3.0 오픈소스 라이선스로 누구나 개인·업무·상업 환경에서 무료로 사용할 수 있습니다. 내장 AI 배경 제거 모델 역시 상업 사용 가능한 Apache-2.0 / MIT 라이선스 모델만 엄선했습니다.',
      },
    ],
    manual: {
      kicker: 'Getting Started & Manual',
      title: '1분 설치, 바로 실전에 투입하는 사용 설명서',
      desc: 'macOS는 Cmd, Windows는 Ctrl 기준으로 동작합니다. 핵심 워크플로우와 단축키를 한눈에 확인하세요.',
      steps: [
        { title: '설치 및 실행', desc: 'macOS는 원라인 명령(curl)으로 경고 없이 설치, Windows는 .exe 실행 후 SmartScreen에서 추가 정보 → 실행을 누릅니다.' },
        { title: '카테고리 & 폴더 등록', desc: 'OS 탐색기에서 자주 쓰는 프로젝트 폴더를 좌측 사이드바로 드래그해 색상별 카테고리로 묶습니다.' },
        { title: 'AI 에이전트 1클릭 등록', desc: '설정 → AI 에이전트 연동(MCP)에서 허용 폴더를 고르고 Claude Code · Gemini CLI · Cursor 등록 버튼을 누릅니다.' },
        { title: '우클릭 & Space로 끝내기', desc: '폴더 우클릭 → AI Agent 요청하기, 파일 선택 후 Space 미리보기/Diff, Ctrl+Shift+P 픽셀화·압축으로 작업합니다.' },
      ],
      sections: [
        {
          open: true,
          sum: '단축키 한눈에 보기 (macOS Cmd / Windows Ctrl)',
          bodyHtml: `<table class="keys-table"><tbody>
            <tr><td><kbd>Space</kbd></td><td>파일 만능 미리보기 (텍스트·코드 2개 선택 시 즉시 Diff 비교)</td></tr>
            <tr><td><kbd>Cmd/Ctrl</kbd>+<kbd>Z</kbd></td><td>파일 삭제·이름변경 실행취소 (최대 10단계)</td></tr>
            <tr><td><kbd>Cmd/Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd></td><td>이미지 픽셀화 / 동영상 압축</td></tr>
            <tr><td><kbd>Cmd/Ctrl</kbd>+<kbd>F</kbd></td><td>글로벌 파일명 즉시 검색 (macOS Spotlight 가속)</td></tr>
            <tr><td><kbd>Cmd/Ctrl</kbd>+<kbd>T</kbd> / <kbd>W</kbd></td><td>새 탭 열기 · 현재 탭 닫기 (고정 탭은 닫기 보호)</td></tr>
            <tr><td><kbd>Cmd/Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>N</kbd></td><td>새 폴더 생성 + 인라인 이름 입력</td></tr>
            <tr><td><kbd>F2</kbd> / <kbd>Cmd/Ctrl</kbd>+<kbd>D</kbd></td><td>인라인 이름변경(다중 일괄 가능) · 파일 복제</td></tr>
            <tr><td><kbd>Ctrl</kbd>+<kbd>스크롤</kbd></td><td>썸네일 크기 실시간 확대·축소 (40px ~ 240px)</td></tr>
          </tbody></table>`,
        },
        {
          open: false,
          sum: 'AI 에이전트 (MCP) 등록 및 폴더 우클릭 요청 가이드',
          bodyHtml: `<ol>
            <li>우측 상단 <strong>설정 → AI 에이전트 연동 (MCP)</strong> 을 엽니다.</li>
            <li>에이전트가 접근할 수 있는 <strong>허용 폴더</strong>(<code>QF_MCP_ROOTS</code>)를 하나 이상 추가합니다.</li>
            <li>사용 중인 클라이언트(Claude Code, Claude Desktop, Cursor, Gemini CLI, Codex CLI) 옆의 <strong>등록</strong>을 누릅니다. 변경 전 기존 설정은 <code>.qfbak</code>으로 자동 백업됩니다.</li>
            <li>이제 허용 폴더 안의 폴더나 파일을 우클릭하면 <strong>AI Agent 요청하기</strong>가 나타나며, 작업 범위는 해당 폴더 하나로 자동 축소됩니다.</li>
          </ol>`,
        },
        {
          open: false,
          sum: 'AI 배경 제거 & 위상 감지 픽셀화 활용 팁',
          bodyHtml: `<ul>
            <li><strong>단색 배경 게임 에셋·아이콘:</strong> 배경 제거 모달에서 <em>색상 기반</em> 모드가 픽셀 단위로 가장 정밀합니다.</li>
            <li><strong>실사 사진·복잡한 일러스트:</strong> <em>AI (ONNX)</em> 모드로 전환해 일반(ISNet), 일러스트(ISNet Anime), 고품질(BiRefNet) 모델을 선택하세요. 추론 결과가 캐시되어 색 번짐 제거·경계 선명도 슬라이더가 즉시 반영됩니다.</li>
            <li><strong>AI 생성 도트 이미지 정돈:</strong> 픽셀화에서 <em>원본 크기 유지</em>를 켜면 규격을 유지한 채 흐릿한 블록 경계와 반투명 외곽만 선명하게 정리합니다.</li>
          </ul>`,
        },
        {
          open: false,
          sum: '압축파일 내부 탐색 & 스마트 폴더 병합',
          bodyHtml: `<ul>
            <li><code>.zip</code>, <code>.7z</code>, <code>.rar</code>, <code>.tar.*</code> 파일을 더블클릭하면 반대편 분할 패널에 압축 내부가 폴더처럼 열립니다.</li>
            <li>중첩 압축도 같은 패널에서 계속 진입할 수 있으며, 필요한 파일만 드래그해 실제 폴더나 외부 앱으로 꺼낼 수 있습니다.</li>
            <li>폴더 병합 시에는 충돌 파일과 덮어쓰기 계획을 먼저 분석한 뒤 안전하게 병합합니다.</li>
          </ul>`,
        },
      ],
    },
    footer: {
      copyright: '© 2026 zzamjak-cloud · GPL-3.0-only Open Source',
      links: [
        { label: 'GitHub', href: REPO_URL },
        { label: 'Releases', href: RELEASES_URL },
        { label: 'Changelog', href: `${REPO_URL}/blob/main/CHANGELOG.md` },
        { label: 'Terminal Assistance', href: 'https://zzamjak-cloud.github.io/TerminalAssistance/' },
        { label: 'English', href: '../en/' },
      ],
    },
  },

  en: {
    lang: 'en',
    locale: 'en_US',
    altLocale: 'ko_KR',
    pageTitle: 'QuickFolder — The Lightweight Desktop File Workspace for Creators & AI Agents',
    metaDesc:
      'Category folder bookmarks, split-view explorer, browse inside archives without extracting, local ONNX AI background removal, crisp pixelation, normal maps, FFmpeg video editing, and right-click AI Agents (17 MCP tools). Built with Tauri 2 + Rust.',
    ogTitle: 'QuickFolder — Beyond a File Explorer. Built for Creators & AI Agents.',
    ogDesc:
      '~4MB Rust native speed · Split view & archive browsing · On-device AI background removal & pixelation · Right-click Claude/Gemini AI Agents (17 MCP tools). Free & Open Source for macOS & Windows.',
    ogImage: `${BASE_URL}/assets/og-en.png`,
    canonical: `${BASE_URL}/en/`,
    skipToMain: 'Skip to main content',
    nav: {
      features: 'Features',
      ai: 'AI & MCP',
      manual: 'Manual',
      compare: 'Compare',
      download: 'Download',
      github: 'GitHub',
    },
    hero: {
      eyebrow: `Latest ${VERSION} · Tauri 2 + Rust · Free & Open Source for macOS & Windows`,
      titlePrefix: 'Beyond a File Explorer. The Desktop Workspace for ',
      titleAccent: 'Creators & AI',
      subtitle:
        'Organize folders by category, browse side-by-side in split view, and peek inside ZIP/7z/RAR archives without extracting. Plus local AI background removal, crisp pixelation, normal maps, FFmpeg editing, and right-click Claude Code & Gemini CLI agents powered by 17 native Rust MCP tools.',
      ctaMac: 'Download for macOS',
      ctaMacSub: 'universal .dmg',
      ctaWin: 'Download for Windows',
      ctaWinSub: 'x64 setup .exe',
      ctaSecondary: 'Star on GitHub',
      installLabel: 'macOS one-line install',
      copy: 'Copy',
      playLabel: '⏸ Pause',
      chapters: [
        { sec: 0, label: '01. Split View & Archives' },
        { sec: 4, label: '02. Right-Click AI Agent' },
        { sec: 8, label: '03. AI Cutout & Pixelate' },
        { sec: 12, label: '04. Diff & Normal Maps' },
      ],
      videoAlt: 'QuickFolder 16-second product showcase demo video',
    },
    stats: [
      { value: '~4 MB', label: '96% lighter than Electron, powered by Tauri 2 + Rust' },
      { value: '17 Tools', label: 'Native Rust MCP tools for Claude, Gemini, Cursor & Codex' },
      { value: '11 Languages', label: 'Localized out of the box across 11 languages' },
      { value: '100% Local', label: 'Private on-device processing · GPL-3.0 Open Source' },
    ],
    showcaseHeader: {
      kicker: 'Core Capabilities',
      title: 'Finish every file, asset, and AI workflow in one native window',
      desc: 'Stop juggling five heavy apps. Browse, convert, compare, and automate directly inside your project folders.',
    },
    mediaUi: {
      gif: 'Animated GIF',
      still: 'Hi-Res Still',
      zoom: 'Zoom',
      close: 'Close',
    },
    showcases: [
      {
        id: 'explorer',
        reverse: false,
        tagClass: 'tag-blue',
        tag: '01 · Ultra-Fast Workspace',
        title: 'Category Shortcuts, Dual Split View, and Zero-Extract Archive Browsing',
        desc: 'Group project folders into color-coded categories, pin critical tabs, and move files seamlessly across dual horizontal or vertical panes. Double-click any ZIP, 7z, RAR, or TAR archive to explore its contents in the opposite pane and drag out only the files you need.',
        bullets: [
          '<strong>Browse inside archives:</strong> Open ZIP, 7z, RAR, and nested archives like normal folders; drag files straight out',
          '<strong>Power file operations:</strong> 10-step Ctrl+Z undo stack, xxh3 duplicate finder, smart folder merge with conflict analysis',
          '<strong>OS & Cloud ready:</strong> Drag files out to any external app, plus smart Google Drive offline sync & copy detection',
        ],
        chips: ['Split View', 'Pinned Tabs', 'ZIP/7z/RAR Browse', 'Ctrl+Z Undo', 'Smart Merge'],
        mediaTitle: 'Split View & Virtual Archive Browsing Demo',
        gifSrc: 'assets/demo-explorer-en.gif',
        stillSrc: 'assets/explorer-split-en.png',
        alt: 'QuickFolder sidebar categories, dual split-pane explorer, and virtual ZIP archive browsing',
      },
      {
        id: 'ai-agent',
        reverse: true,
        tagClass: 'tag-purple',
        tag: '02 · AI Agent Integration (MCP)',
        title: 'Right-Click Any Folder and Delegate Tasks to Your AI Agent',
        desc: 'Register QuickFolder’s bundled MCP server with one click—no manual JSON editing required. Right-click any folder or file and choose “Ask AI Agent” to stream live progress as Claude Code, Gemini CLI, or Codex CLI runs 17 high-speed Rust tools on your files.',
        bullets: [
          '<strong>Strict folder sandboxing:</strong> Rust enforces your <code>QF_MCP_ROOTS</code> allowlist and narrows right-click runs to that single folder',
          '<strong>Safety gates built in:</strong> Destructive operations require explicit <code>confirm</code>; permanent delete is never exposed (Trash only)',
          '<strong>Bundled batch CLI (<code>qf</code>):</strong> Run the exact same multi-core Rust pipelines in terminal scripts or CI',
        ],
        chips: ['Claude Code', 'Gemini CLI', 'Cursor', 'Claude Desktop', 'Codex CLI'],
        mediaTitle: 'Right-Click AI Agent Streaming & MCP Tools Demo',
        gifSrc: 'assets/demo-ai-agent-en.gif',
        stillSrc: 'assets/ai-agent-en.png',
        alt: 'QuickFolder right-click Ask AI Agent modal streaming Claude Code MCP tool calls',
      },
      {
        id: 'ai-studio',
        reverse: false,
        tagClass: 'tag-emerald',
        tag: '03 · Built-In AI Image, Pixel & Media Studio',
        title: 'On-Device AI Background Removal & Phase-Aware Pixelation Engine',
        desc: 'Cut clean foregrounds from complex photos and illustrations locally using ONNX models (ISNet, ISNet Anime, BiRefNet), or snap blurry AI-generated art into razor-sharp pixel assets in 48ms with grid-phase detection, core-mode color sampling, and binary alpha edges.',
        bullets: [
          '<strong>Private AI cutouts (commercial-safe):</strong> Color decontamination & edge sliders update instantly from cached masks',
          '<strong>WYSIWYG pixelation:</strong> 100% pixel-exact preview matches saved output with zero muddy anti-aliased halos',
          '<strong>FFmpeg video, GIF & Rust PDF tools:</strong> Compress, trim, cut, concat videos, convert MP4↔GIF, and shrink PDFs natively',
        ],
        chips: ['ONNX BiRefNet / ISNet', 'Phase-Aware Pixelate', 'FFmpeg Video/GIF', 'Pure Rust PDF'],
        mediaTitle: 'AI Background Removal & Pixelation Studio Demo',
        gifSrc: 'assets/demo-studio-en.gif',
        stillSrc: 'assets/ai-studio-en.png',
        alt: 'QuickFolder built-in ONNX AI background removal and real-time pixelation preview',
      },
      {
        id: 'preview-toolkit',
        reverse: true,
        tagClass: 'tag-amber',
        tag: '04 · Universal Preview & Game/Dev Toolkit',
        title: 'Press Space for Instant Previews, Side-by-Side Diffs & Normal Maps',
        desc: 'Inspect images, PSDs, videos, 3D models (.fbx/.obj), PDFs, HWP docs, fonts (.ttf/.otf), JSON trees, and syntax-highlighted code with a single tap of Space. Select any two text files for instant Git-free diffing, or pack sprite sheets and generate seamless normal maps.',
        bullets: [
          '<strong>Instant 2-file Diff viewer:</strong> Select two configs, scripts, or markdown files and press <code>Space</code> to compare line-by-line',
          '<strong>Indie game dev ready:</strong> Sprite sheet packer/unpacker plus seamless tiling Normal, Parallax & Occlusion maps (MapMaker)',
          '<strong>Docs, fonts & annotations:</strong> TipTap Markdown editor, image drawing annotations, font tester & merger',
        ],
        chips: ['Space Quick Preview', '2-File Diff', '3D / PSD / HWP', 'Sprite Sheet', 'Normal Map'],
        mediaTitle: 'Side-by-Side Diff Viewer & Seamless Normal Map Generator',
        gifSrc: 'assets/demo-preview-en.gif',
        stillSrc: 'assets/preview-toolkit-en.png',
        alt: 'QuickFolder side-by-side text Diff viewer and MapMaker normal map live preview',
      },
    ],
    mcpBanner: {
      title: '17 Native Rust MCP Tools — Give Your AI Agent Real Local File Superpowers',
      desc: 'Both the stdio MCP server (qf-mcp) and standalone multi-core batch CLI (qf) ship inside the app. Pick your allowed folders and click Register once.',
      clients: ['Claude Code', 'Claude Desktop', 'Cursor', 'Gemini CLI', 'Codex CLI'],
      groups: [
        {
          title: '🔍 Inspect & Search (7)',
          tools: ['qf_info', 'qf_list_directory', 'qf_search_files', 'qf_find_duplicates', 'qf_image_info', 'qf_folder_size', 'qf_extract_text (HWP)'],
        },
        {
          title: '⚡ Generate & Batch Process (6)',
          tools: ['qf_image_batch (AI BG / Pixel / Resize)', 'qf_maps (Normal / AO)', 'qf_sprite_sheet', 'qf_video (FFmpeg)', 'qf_pdf_compress', 'qf_archive'],
        },
        {
          title: '🛡️ Guarded Mutations (4)',
          tools: ['qf_file_ops (confirm)', 'qf_delete (Trash only)', 'qf_folder_merge (dry-run)', 'qf_restore_trash (root check)'],
        },
      ],
      cliLabel: 'Batch CLI (qf) — automate the exact same Rust core in CI or terminal',
      cliCode: `# Batch pixelate a whole asset folder on all CPU cores
qf image pixelate ~/GameAssets --pixel-size 8 --max-colors 32 -r

# Export duplicate scan report as JSON
qf --json duplicates ~/Downloads

# Register QuickFolder MCP for Claude Code with explicit root sandboxing
qf mcp install --client claude-code --root ~/Pictures --root ~/Projects`,
    },
    bentoHeader: {
      kicker: 'Built For Daily Craft',
      title: 'Thoughtful details that save minutes every single hour',
      desc: 'Refined from real-world creative, indie game, and software engineering workflows.',
    },
    bento: {
      themesTitle: '10 Built-In Theme Presets + Custom Accent',
      themesDesc: 'From native macOS & Windows Light/Dark to Navy, Graphite, Forest, and Purple. Click a preset below to preview QuickFolder’s real theme palette.',
      themePresets: [
        { id: 'navy', label: 'Navy', color: '#3b82f6' },
        { id: 'graphite', label: 'Graphite', color: '#22c55e' },
        { id: 'slate', label: 'Slate', color: '#a855f7' },
        { id: 'purple', label: 'Purple', color: '#ec4899' },
        { id: 'forest', label: 'Forest', color: '#10b981' },
        { id: 'macos-dark', label: 'macOS Dark', color: '#0a84ff' },
        { id: 'macos-light', label: 'macOS Light', color: '#007aff' },
      ],
      miniFiles: ['hero_cat.png', 'tile_norm.png', 'level_v2.zip'],
      shortcutsTitle: 'Keyboard-First Speed',
      shortcutsDesc: 'Navigate, multi-select, preview, pixelate, compress, and undo without ever reaching for the mouse.',
      shortcuts: [
        { keys: 'Space', label: 'Universal Preview / 2-File Diff' },
        { keys: 'Ctrl+Z', label: '10-Step Undo Stack' },
        { keys: 'Ctrl+Shift+P', label: 'Pixelate / Compress Video' },
        { keys: 'Ctrl+F', label: 'Instant Global Search' },
        { keys: 'Ctrl+T / W', label: 'New / Close Tab' },
      ],
      cards: [
        {
          icon: '☁️',
          title: 'Smart Google Drive & Cloud Handling',
          desc: 'Automatically switches cloud-to-local drags to safe copies and keeps thumbnails responsive even on un-synced cloud files.',
        },
        {
          icon: '🖼️',
          title: 'Cached Thumbnails & Dual-Format Copy',
          desc: 'Instant disk-cached image, PSD & video previews. Copying an image places both file reference and raw image data on your OS clipboard.',
        },
        {
          icon: '🔄',
          title: 'Signed Auto-Updates & Terminal Presets',
          desc: 'In-app minisign-verified auto-updates, plus right-click presets to launch your favorite terminal or external editor on any folder.',
        },
      ],
    },
    compareHeader: {
      kicker: 'Why QuickFolder',
      title: 'How QuickFolder compares to default explorers & Electron apps',
      desc: 'Native Rust speed meets an all-in-one creator & AI studio in a ~4MB footprint.',
    },
    compare: {
      headers: ['Capability', 'Default OS Explorer', 'Typical Electron App', 'QuickFolder (Tauri 2 + Rust)'],
      rows: [
        ['Installer Size', 'Built-in', '~100 MB+', '~3.7 – 5 MB (96% smaller)'],
        ['Split View · Pinned Tabs · Categories', 'Basic', 'Partial', 'Category DnD + Dual Split + Pinned Tabs'],
        ['Browse Inside Archives', 'Extract first', 'Plugin needed', 'Browse ZIP/7z/RAR & drag files straight out'],
        ['AI Cutout · Pixelate · Video · Normal Map', 'Requires external apps', 'Not included', 'ONNX AI BG · Pixelate · MapMaker · FFmpeg built-in'],
        ['AI Agent Integration (MCP)', 'None', 'None', 'Right-click AI Request + 17 MCP tools + Sandbox'],
        ['Pricing & License', 'OS-bound', 'Often paid subscription', '100% Free & Open Source (GPL-3.0)'],
      ],
    },
    download: {
      title: 'Start using QuickFolder for free today',
      desc: 'Available for macOS (Apple Silicon & Intel Universal) and Windows (x64). After the first install, future releases update automatically inside the app.',
      macTitle: 'macOS (Universal)',
      macBadge: 'One-Line Install Recommended',
      macNote: 'Paste one line in Terminal to install & launch immediately with zero Gatekeeper prompts.',
      macBtnDmg: 'Download DMG',
      winTitle: 'Windows (64-bit)',
      winBadge: 'NSIS Installer',
      winNote: 'Run the lightweight .exe installer. If SmartScreen appears, click “More info → Run anyway”.',
      winBtnExe: 'Download Windows (.exe)',
      allReleases: 'All Releases & CLI (qf)',
      shareLabel: 'Love QuickFolder? Share it with your network:',
      shareX: 'Share on X',
      shareLinkedIn: 'Share on LinkedIn',
      shareText:
        'Meet QuickFolder — a ~4MB open-source Rust desktop workspace that combines dual split explorer, archive browsing, local AI background removal, crisp pixelation, normal maps & right-click Claude/Gemini AI Agents (17 MCP tools).',
    },
    faqs: [
      {
        q: 'Does AI background removal upload my images to the cloud?',
        a: 'Never. Everything runs 100% locally on your machine via ONNX Runtime. On first use, QuickFolder downloads the runtime and your chosen commercial-safe open model (ISNet or BiRefNet) with strict sha256 verification—after that, it works completely offline.',
      },
      {
        q: 'How is AI Agent (MCP) access kept safe on my computer?',
        a: 'Strict Rust-enforced sandboxing. Agents can only touch folders you explicitly add to <code>QF_MCP_ROOTS</code> (resolving symlinks and <code>..</code> traversal), and right-click requests narrow scope down to that single folder. Destructive actions require confirmation, and permanent deletion is never exposed.',
      },
      {
        q: 'Why does macOS or Windows show a security prompt on first install?',
        a: 'QuickFolder is a free open-source project distributed without paid code-signing certificates. On macOS, our one-line <code>curl ... | sh</code> installer avoids Gatekeeper warnings cleanly. Once installed, all in-app auto-updates are cryptographically verified via minisign.',
      },
      {
        q: 'Can I use QuickFolder for commercial or studio work?',
        a: 'Yes! QuickFolder is free and open source under GPL-3.0-only, and all bundled AI background removal models use permissive commercial-friendly licenses (Apache-2.0 / MIT).',
      },
    ],
    manual: {
      kicker: 'Getting Started & Manual',
      title: 'Up and running in 1 minute — built-in quick manual',
      desc: 'Shortcuts use Cmd on macOS and Ctrl on Windows. Expand any section below for the complete workflow guide.',
      steps: [
        { title: 'Install & Launch', desc: 'On macOS, run the one-line curl installer for zero Gatekeeper prompts. On Windows, run the .exe installer and choose More info → Run anyway.' },
        { title: 'Pin Your Folders', desc: 'Drag frequently used project folders from Finder/Explorer into color-coded sidebar categories.' },
        { title: '1-Click MCP Setup', desc: 'Open Settings → AI Agent Integration (MCP), pick your allowed root folders, and register Claude Code, Gemini CLI, or Cursor.' },
        { title: 'Right-Click & Space', desc: 'Right-click folders to Ask AI Agent, press Space to preview or diff two files, and hit Ctrl+Shift+P to pixelate or compress.' },
      ],
      sections: [
        {
          open: true,
          sum: 'Essential Keyboard Shortcuts (Cmd on macOS / Ctrl on Windows)',
          bodyHtml: `<table class="keys-table"><tbody>
            <tr><td><kbd>Space</kbd></td><td>Universal quick preview (select 2 text/code files for instant Diff)</td></tr>
            <tr><td><kbd>Cmd/Ctrl</kbd>+<kbd>Z</kbd></td><td>Undo delete & rename operations (up to 10 steps)</td></tr>
            <tr><td><kbd>Cmd/Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd></td><td>Pixelate image / Compress video</td></tr>
            <tr><td><kbd>Cmd/Ctrl</kbd>+<kbd>F</kbd></td><td>Instant global file search (Spotlight-accelerated on macOS)</td></tr>
            <tr><td><kbd>Cmd/Ctrl</kbd>+<kbd>T</kbd> / <kbd>W</kbd></td><td>New tab · Close tab (pinned tabs are close-protected)</td></tr>
            <tr><td><kbd>Cmd/Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>N</kbd></td><td>Create new folder with inline rename</td></tr>
            <tr><td><kbd>F2</kbd> / <kbd>Cmd/Ctrl</kbd>+<kbd>D</kbd></td><td>Inline batch rename · Duplicate selection</td></tr>
            <tr><td><kbd>Ctrl</kbd>+<kbd>Scroll</kbd></td><td>Smooth thumbnail zoom (40px – 240px)</td></tr>
          </tbody></table>`,
        },
        {
          open: false,
          sum: 'Connecting AI Agents (MCP) & Right-Click Requests',
          bodyHtml: `<ol>
            <li>Open <strong>Settings → AI Agent Integration (MCP)</strong>.</li>
            <li>Add one or more allowed root directories (<code>QF_MCP_ROOTS</code>). Registration stays locked until at least one root is chosen.</li>
            <li>Click <strong>Register</strong> next to Claude Code, Claude Desktop, Cursor, Gemini CLI, or Codex CLI. Existing configs are automatically backed up as <code>.qfbak</code>.</li>
            <li>Right-click any folder or file inside your allowed roots and choose <strong>Ask AI Agent</strong>—scope narrows automatically to that single folder.</li>
          </ol>`,
        },
        {
          open: false,
          sum: 'AI Background Removal & Phase-Aware Pixelation Tips',
          bodyHtml: `<ul>
            <li><strong>Solid-background sprites & icons:</strong> Use <em>Color Key</em> mode for exact pixel-accurate transparency.</li>
            <li><strong>Photos & complex illustrations:</strong> Switch to <em>AI (ONNX)</em> and choose ISNet General, ISNet Anime, or BiRefNet Lite. Mask caching makes decontaminate & edge sliders respond in milliseconds.</li>
            <li><strong>Fixing blurry AI pixel art:</strong> Enable <em>Keep Original Size</em> in Pixelate to clean grid phase and semi-transparent outlines while preserving exact dimensions.</li>
          </ul>`,
        },
        {
          open: false,
          sum: 'Zero-Extract Archive Browsing & Smart Folder Merge',
          bodyHtml: `<ul>
            <li>Double-click <code>.zip</code>, <code>.7z</code>, <code>.rar</code>, or <code>.tar.*</code> archives to browse them in the opposite split pane without extracting.</li>
            <li>Nested archives open inline in the same pane, and dragging files out materializes only what you select.</li>
            <li>Smart Folder Merge previews conflicts before writing, keeping your data safe.</li>
          </ul>`,
        },
      ],
    },
    footer: {
      copyright: '© 2026 zzamjak-cloud · GPL-3.0-only Open Source',
      links: [
        { label: 'GitHub', href: REPO_URL },
        { label: 'Releases', href: RELEASES_URL },
        { label: 'Changelog', href: `${REPO_URL}/blob/main/CHANGELOG.md` },
        { label: 'Terminal Assistance', href: 'https://zzamjak-cloud.github.io/TerminalAssistance/' },
        { label: '한국어', href: '../ko/' },
      ],
    },
  },
};

function esc(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function renderPage(langKey, { assetPrefix, koHref, enHref, canonicalOverride }) {
  const c = CONTENT[langKey];
  const canonical = canonicalOverride || c.canonical;
  const xShareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(c.download.shareText)}&url=${encodeURIComponent(canonical)}`;
  const liShareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(canonical)}`;
  const heroVideoMp4 = `${assetPrefix}assets/quickfolder-demo-${langKey}.mp4`;
  const heroVideoWebm = `${assetPrefix}assets/quickfolder-demo-${langKey}.webm`;
  const heroPoster = `${assetPrefix}assets/hero-${langKey}.png`;

  const footerLinks = c.footer.links.map((item) => {
    if (item.href === '../en/') return { ...item, href: enHref };
    if (item.href === '../ko/') return { ...item, href: koHref };
    return item;
  });

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'QuickFolder',
    operatingSystem: 'macOS, Windows',
    applicationCategory: 'UtilitiesApplication',
    softwareVersion: PKG.version,
    license: 'https://www.gnu.org/licenses/gpl-3.0.html',
    url: canonical,
    downloadUrl: RELEASES_URL,
    image: c.ogImage,
    description: c.metaDesc,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  };

  return `<!DOCTYPE html>
<html lang="${c.lang}" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="dark light">
  <title>${esc(c.pageTitle)}</title>
  <meta name="description" content="${esc(c.metaDesc)}">
  <link rel="canonical" href="${esc(canonical)}">
  <link rel="alternate" hreflang="ko" href="${BASE_URL}/ko/">
  <link rel="alternate" hreflang="en" href="${BASE_URL}/en/">
  <link rel="alternate" hreflang="x-default" href="${BASE_URL}/">

  <!-- Open Graph (LinkedIn / Facebook / Discord / Slack) -->
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="QuickFolder">
  <meta property="og:locale" content="${c.locale}">
  <meta property="og:locale:alternate" content="${c.altLocale}">
  <meta property="og:url" content="${esc(canonical)}">
  <meta property="og:title" content="${esc(c.ogTitle)}">
  <meta property="og:description" content="${esc(c.ogDesc)}">
  <meta property="og:image" content="${esc(c.ogImage)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(c.ogTitle)}">

  <!-- X (Twitter) Card -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(c.ogTitle)}">
  <meta name="twitter:description" content="${esc(c.ogDesc)}">
  <meta name="twitter:image" content="${esc(c.ogImage)}">
  <meta name="twitter:image:alt" content="${esc(c.ogTitle)}">

  <link rel="icon" type="image/png" href="${assetPrefix}assets/favicon.png">
  <link rel="apple-touch-icon" href="${assetPrefix}assets/apple-touch-icon.png">

  <!-- 웹폰트 (성능 최적화 preconnect) -->
  <link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;600;700&display=swap">

  <link rel="stylesheet" href="${assetPrefix}assets/style.css">
  <script>
    // 초기 FOUC 방지를 위한 저장 테마 즉시 적용
    try {
      var t = localStorage.getItem('qf-site-theme');
      if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t;
    } catch (e) {}
  </script>
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>
<body>
  <a class="skip-link" href="#main-content">${esc(c.skipToMain)}</a>

  <header class="site-header">
    <div class="container nav-bar">
      <a class="brand" href="#top" aria-label="QuickFolder Home">
        <img src="${assetPrefix}assets/icon.png" alt="QuickFolder Logo" width="30" height="30">
        <span>QuickFolder</span>
        <span class="brand-badge" data-release-version>${esc(VERSION)}</span>
      </a>

      <nav aria-label="Primary Navigation">
        <ul class="nav-links">
          <li><a href="#features">${esc(c.nav.features)}</a></li>
          <li><a href="#ai-mcp">${esc(c.nav.ai)}</a></li>
          <li><a href="#manual">${esc(c.nav.manual)}</a></li>
          <li><a href="#compare">${esc(c.nav.compare)}</a></li>
          <li><a href="#download">${esc(c.nav.download)}</a></li>
        </ul>
      </nav>

      <div class="nav-actions">
        <div class="lang-switch" role="navigation" aria-label="Language switcher">
          <a href="${koHref}"${langKey === 'ko' ? ' aria-current="page"' : ''}>한국어</a>
          <a href="${enHref}"${langKey === 'en' ? ' aria-current="page"' : ''}>EN</a>
        </div>

        <button type="button" id="theme-toggle" class="icon-btn" aria-label="Toggle color theme" aria-pressed="false">
          <svg class="icon-sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="4"></circle>
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path>
          </svg>
          <svg class="icon-moon" style="display:none" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>
          </svg>
        </button>

        <a class="btn btn-sm btn-primary" href="#download">${esc(c.nav.download)}</a>
      </div>
    </div>
  </header>

  <main id="main-content">
    <!-- 히어로 섹션 -->
    <section id="top" class="hero">
      <div class="container">
        <div class="hero-eyebrow">
          <span class="eyebrow-dot" aria-hidden="true"></span>
          <span>${esc(c.hero.eyebrow)}</span>
        </div>

        <h1>
          ${esc(c.hero.titlePrefix)}<span class="gradient-text">${esc(c.hero.titleAccent)}</span>
        </h1>

        <p class="hero-subtitle">${esc(c.hero.subtitle)}</p>

        <div class="hero-cta">
          <a class="btn btn-lg btn-dl btn-primary" data-dl-macos href="${RELEASES_URL}" target="_blank" rel="noopener noreferrer">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
            <span class="btn-dl-text"><span>${esc(c.hero.ctaMac)}</span><small>${esc(c.hero.ctaMacSub)}</small></span>
          </a>
          <a class="btn btn-lg btn-dl btn-secondary" data-dl-windows href="${RELEASES_URL}" target="_blank" rel="noopener noreferrer">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
            <span class="btn-dl-text"><span>${esc(c.hero.ctaWin)}</span><small>${esc(c.hero.ctaWinSub)}</small></span>
          </a>
          <a class="btn btn-lg btn-secondary" href="${REPO_URL}" target="_blank" rel="noopener noreferrer">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.05 11.05 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.26 5.68.42.36.79 1.07.79 2.15 0 1.55-.01 2.8-.01 3.18 0 .31.21.66.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></svg>
            <span>${esc(c.hero.ctaSecondary)}</span>
          </a>
        </div>

        <div class="install-pill">
          <span class="install-pill-label">${esc(c.hero.installLabel)}</span>
          <code>${esc(MAC_INSTALL_CMD)}</code>
          <button type="button" class="copy-btn" data-copy="${esc(MAC_INSTALL_CMD)}">${esc(c.hero.copy)}</button>
        </div>

        <div class="hero-stage">
          <div class="hero-stage-inner">
            <video
              id="hero-video"
              class="hero-video"
              autoplay
              loop
              muted
              playsinline
              preload="metadata"
              width="1280"
              height="800"
              poster="${heroPoster}"
              aria-label="${esc(c.hero.videoAlt)}"
            >
              <source src="${heroVideoWebm}" type="video/webm">
              <source src="${heroVideoMp4}" type="video/mp4">
            </video>
            <div class="stage-controls">
              <button type="button" id="hero-play-toggle" class="stage-pill" aria-pressed="true">${esc(c.hero.playLabel)}</button>
            </div>
          </div>
        </div>

        <div class="hero-caption" role="group" aria-label="Demo chapters">
          ${c.hero.chapters
            .map((ch) => `<button type="button" class="scene-chip" data-seek="${ch.sec}">${esc(ch.label)}</button>`)
            .join('\n          ')}
        </div>
      </div>
    </section>

    <!-- 통계 스트립 -->
    <section class="stats-strip" aria-label="Key highlights">
      <div class="container">
        <div class="stats-grid">
          ${c.stats
            .map(
              (s) => `<div class="stat-card reveal">
            <div class="stat-value">${esc(s.value)}</div>
            <div class="stat-label">${esc(s.label)}</div>
          </div>`,
            )
            .join('\n          ')}
        </div>
      </div>
    </section>

    <!-- 핵심 기능 4대 쇼케이스 -->
    <section id="features" class="section">
      <div class="container">
        <div class="section-header reveal">
          <span class="section-kicker">${esc(c.showcaseHeader.kicker)}</span>
          <h2>${esc(c.showcaseHeader.title)}</h2>
          <p>${esc(c.showcaseHeader.desc)}</p>
        </div>

        <div class="showcase-list">
          ${c.showcases
            .map(
              (item) => `<article id="${item.id}" class="showcase-row${item.reverse ? ' reverse' : ''} reveal">
            <div class="showcase-copy">
              <span class="feature-tag ${item.tagClass}">${esc(item.tag)}</span>
              <h3>${esc(item.title)}</h3>
              <p>${esc(item.desc)}</p>
              <ul class="bullet-list">
                ${item.bullets
                  .map((b) => `<li><span class="check-icon" aria-hidden="true">✓</span><span>${b}</span></li>`)
                  .join('\n                ')}
              </ul>
              <div class="chip-row">
                ${item.chips.map((ch) => `<span class="mini-chip">${esc(ch)}</span>`).join('')}
              </div>
            </div>

            <div class="showcase-media">
              <div class="media-card" data-mode="gif" data-title="${esc(item.mediaTitle)}">
                <div class="media-toolbar">
                  <div class="media-dots" aria-hidden="true"><span></span><span></span><span></span></div>
                  <div class="media-tabs" role="group" aria-label="View mode">
                    <button type="button" class="media-tab" data-media-mode="gif" aria-pressed="true">${esc(c.mediaUi.gif)}</button>
                    <button type="button" class="media-tab" data-media-mode="still" aria-pressed="false">${esc(c.mediaUi.still)}</button>
                  </div>
                  <button type="button" class="zoom-btn">${esc(c.mediaUi.zoom)} ⤢</button>
                </div>
                <div class="media-viewport">
                  <img
                    class="media-gif"
                    src="${assetPrefix}${item.gifSrc}"
                    alt="${esc(item.alt)}"
                    width="1280"
                    height="800"
                    loading="lazy"
                  >
                  <img
                    class="media-still"
                    src="${assetPrefix}${item.stillSrc}"
                    alt="${esc(item.alt)}"
                    width="1280"
                    height="800"
                    loading="lazy"
                  >
                </div>
              </div>
            </div>
          </article>`,
            )
            .join('\n\n          ')}
        </div>

        <!-- MCP 17종 도구 상세 배너 -->
        <div id="ai-mcp" class="mcp-banner reveal">
          <div class="mcp-top">
            <div>
              <h3>${esc(c.mcpBanner.title)}</h3>
              <p>${esc(c.mcpBanner.desc)}</p>
            </div>
            <div class="client-badges" aria-label="Supported AI clients">
              ${c.mcpBanner.clients.map((cl) => `<span class="client-badge">⚡ ${esc(cl)}</span>`).join('')}
            </div>
          </div>

          <div class="mcp-grid">
            ${c.mcpBanner.groups
              .map(
                (g) => `<div class="mcp-group">
              <h4>${esc(g.title)}</h4>
              <div class="mcp-tools">
                ${g.tools.map((tool) => `<span class="mcp-tool">${esc(tool)}</span>`).join('')}
              </div>
            </div>`,
              )
              .join('\n            ')}
          </div>

          <div class="cli-snippet">
            <div class="cli-snippet-bar">
              <span>${esc(c.mcpBanner.cliLabel)}</span>
              <button type="button" class="copy-btn" data-copy="${esc(c.mcpBanner.cliCode)}">${esc(c.hero.copy)}</button>
            </div>
            <pre role="region" aria-label="${esc(c.mcpBanner.cliLabel)}" tabindex="0"><code>${esc(c.mcpBanner.cliCode)}</code></pre>
          </div>
        </div>
      </div>
    </section>

    <!-- 벤토 그리드: 테마 스위처 + 단축키 + 디테일 -->
    <section id="toolkit" class="section">
      <div class="container">
        <div class="section-header reveal">
          <span class="section-kicker">${esc(c.bentoHeader.kicker)}</span>
          <h2>${esc(c.bentoHeader.title)}</h2>
          <p>${esc(c.bentoHeader.desc)}</p>
        </div>

        <div class="bento-grid">
          <div class="bento-card span-6 reveal">
            <div class="bento-icon" aria-hidden="true">🎨</div>
            <h3>${esc(c.bento.themesTitle)}</h3>
            <p>${esc(c.bento.themesDesc)}</p>
            <div class="theme-swatches" role="group" aria-label="QuickFolder theme presets">
              ${c.bento.themePresets
                .map(
                  (p, idx) => `<button type="button" class="swatch-btn" data-preset="${p.id}" aria-pressed="${idx === 0 ? 'true' : 'false'}">
                <span class="swatch-dot" style="background:${p.color}"></span>
                <span>${esc(p.label)}</span>
              </button>`,
                )
                .join('\n              ')}
            </div>
            <div id="mini-theme-preview" class="mini-app-preview" aria-label="Live theme preview">
              <div class="mini-sidebar">
                <div class="mini-pill active">★ GameAssets</div>
                <div class="mini-pill">📁 Renders</div>
                <div class="mini-pill">📁 Releases</div>
              </div>
              <div class="mini-main">
                ${c.bento.miniFiles.map((f) => `<div class="mini-file">${esc(f)}</div>`).join('')}
              </div>
            </div>
          </div>

          <div class="bento-card span-6 reveal">
            <div class="bento-icon" aria-hidden="true">⌨️</div>
            <h3>${esc(c.bento.shortcutsTitle)}</h3>
            <p>${esc(c.bento.shortcutsDesc)}</p>
            <div class="kbd-list">
              ${c.bento.shortcuts
                .map((s) => `<span class="kbd-item"><kbd>${esc(s.keys)}</kbd><span>${esc(s.label)}</span></span>`)
                .join('\n              ')}
            </div>
          </div>

          ${c.bento.cards
            .map(
              (card) => `<div class="bento-card reveal">
            <div class="bento-icon" aria-hidden="true">${card.icon}</div>
            <h3>${esc(card.title)}</h3>
            <p>${esc(card.desc)}</p>
          </div>`,
            )
            .join('\n          ')}
        </div>
      </div>
    </section>

    <!-- 시작하기 & 사용 설명서 -->
    <section id="manual" class="section">
      <div class="container">
        <div class="section-header reveal">
          <span class="section-kicker">${esc(c.manual.kicker)}</span>
          <h2>${esc(c.manual.title)}</h2>
          <p>${esc(c.manual.desc)}</p>
        </div>

        <ol class="steps-grid reveal">
          ${c.manual.steps
            .map((st) => `<li><h3>${esc(st.title)}</h3><p>${esc(st.desc)}</p></li>`)
            .join('\n          ')}
        </ol>

        <div class="manual-grid reveal">
          ${c.manual.sections
            .map(
              (sec) => `<details${sec.open ? ' open' : ''}>
            <summary>${esc(sec.sum)}</summary>
            <div class="manual-body">${sec.bodyHtml}</div>
          </details>`,
            )
            .join('\n          ')}
        </div>
      </div>
    </section>

    <!-- 비교 섹션 -->
    <section id="compare" class="section">
      <div class="container">
        <div class="section-header reveal">
          <span class="section-kicker">${esc(c.compareHeader.kicker)}</span>
          <h2>${esc(c.compareHeader.title)}</h2>
          <p>${esc(c.compareHeader.desc)}</p>
        </div>

        <div class="compare-wrap reveal">
          <table class="compare-table">
            <thead>
              <tr>
                ${c.compare.headers
                  .map((h, i) => `<th${i === 3 ? ' class="qf-col"' : ''}>${esc(h)}</th>`)
                  .join('')}
              </tr>
            </thead>
            <tbody>
              ${c.compare.rows
                .map(
                  (row) => `<tr>
                ${row
                  .map((cell, i) => `<td${i === 3 ? ' class="qf-col"' : ''}>${esc(cell)}</td>`)
                  .join('')}
              </tr>`,
                )
                .join('\n              ')}
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- 다운로드 & FAQ -->
    <section id="download" class="section">
      <div class="container">
        <div class="download-box reveal">
          <h2>${esc(c.download.title)}</h2>
          <p>${esc(c.download.desc)}</p>

          <div class="download-cards">
            <div class="dl-card" data-os="macos">
              <div class="dl-card-head">
                <h3> ${esc(c.download.macTitle)}</h3>
                <span class="brand-badge">${esc(c.download.macBadge)}</span>
              </div>
              <p class="dl-note">${esc(c.download.macNote)}</p>
              <div class="dl-cmd">
                <code>${esc(MAC_INSTALL_CMD)}</code>
                <button type="button" class="copy-btn" data-copy="${esc(MAC_INSTALL_CMD)}">${esc(c.hero.copy)}</button>
              </div>
              <div class="dl-links">
                <a class="btn btn-sm btn-primary" data-dl-macos href="${RELEASES_URL}" target="_blank" rel="noopener noreferrer">${esc(c.download.macBtnDmg)}</a>
                <a class="btn btn-sm btn-secondary" href="${RELEASES_URL}" target="_blank" rel="noopener noreferrer">${esc(c.download.allReleases)}</a>
              </div>
            </div>

            <div class="dl-card" data-os="windows">
              <div class="dl-card-head">
                <h3>🪟 ${esc(c.download.winTitle)}</h3>
                <span class="brand-badge">${esc(c.download.winBadge)}</span>
              </div>
              <p class="dl-note">${esc(c.download.winNote)}</p>
              <div class="dl-links">
                <a class="btn btn-sm btn-primary" data-dl-windows href="${RELEASES_URL}" target="_blank" rel="noopener noreferrer">${esc(c.download.winBtnExe)}</a>
                <a class="btn btn-sm btn-secondary" href="${RELEASES_URL}" target="_blank" rel="noopener noreferrer">${esc(c.download.allReleases)}</a>
              </div>
            </div>
          </div>

          <div class="share-strip">
            <span>${esc(c.download.shareLabel)}</span>
            <a class="btn btn-sm btn-secondary" href="${xShareUrl}" target="_blank" rel="noopener noreferrer">𝕏 ${esc(c.download.shareX)}</a>
            <a class="btn btn-sm btn-secondary" href="${liShareUrl}" target="_blank" rel="noopener noreferrer">in ${esc(c.download.shareLinkedIn)}</a>
          </div>
        </div>

        <section class="faq-list reveal" aria-label="FAQ">
          ${c.faqs
            .map(
              (f, idx) => `<details name="qf-faq"${idx === 0 ? ' open' : ''}>
            <summary>${esc(f.q)}</summary>
            <div class="faq-body">${f.a}</div>
          </details>`,
            )
            .join('\n          ')}
        </section>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <div>${esc(c.footer.copyright)}</div>
      <div class="footer-links">
        ${footerLinks
          .map((l) => {
            const ext = l.href.startsWith('http');
            return `<a href="${l.href}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(l.label)}</a>`;
          })
          .join('\n        ')}
      </div>
    </div>
  </footer>

  <!-- 네이티브 라이트박스 다이얼로그 -->
  <dialog id="media-lightbox" class="lightbox" closedby="any">
    <div class="lightbox-head">
      <span id="lightbox-title" class="lightbox-title">Preview</span>
      <form method="dialog">
        <button type="submit" class="btn btn-sm btn-secondary">${esc(c.mediaUi.close)} ✕</button>
      </form>
    </div>
    <div class="lightbox-body">
      <img id="lightbox-img" src="" alt="">
    </div>
  </dialog>

  <script src="${assetPrefix}assets/app.js" defer></script>
</body>
</html>
`;
}

// 1. 루트 /index.html (영문 글로벌 기본 + 한국어 버튼)
fs.mkdirSync(path.join(SITE_DIR, 'ko'), { recursive: true });
fs.mkdirSync(path.join(SITE_DIR, 'en'), { recursive: true });

fs.writeFileSync(
  path.join(SITE_DIR, 'index.html'),
  renderPage('en', {
    assetPrefix: './',
    koHref: './ko/',
    enHref: './en/',
    canonicalOverride: `${BASE_URL}/`,
  }),
  'utf8',
);

// 2. 영문 전용 /en/index.html
fs.writeFileSync(
  path.join(SITE_DIR, 'en', 'index.html'),
  renderPage('en', {
    assetPrefix: '../',
    koHref: '../ko/',
    enHref: './',
    canonicalOverride: `${BASE_URL}/en/`,
  }),
  'utf8',
);

// 3. 한국어 전용 /ko/index.html
fs.writeFileSync(
  path.join(SITE_DIR, 'ko', 'index.html'),
  renderPage('ko', {
    assetPrefix: '../',
    koHref: './',
    enHref: '../en/',
    canonicalOverride: `${BASE_URL}/ko/`,
  }),
  'utf8',
);

console.log(`✅ Built site/index.html, site/en/index.html, site/ko/index.html (${VERSION})`);
