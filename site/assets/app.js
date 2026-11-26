/**
 * QuickFolder 공식 웹사이트 인터랙션 스크립트
 * - 다크/라이트 테마 전환 + 시스템 설정 동기화
 * - 원클릭 설치 명령어 복사
 * - 히어로 쇼케이스 영상 재생/일시정지 & reduced-motion 준수
 * - GIF / 고해상도 스크린샷 전환 & 네이티브 <dialog> 라이트박스
 * - QuickFolder 10종 실제 테마 프리셋 미니 인터랙티브 프리뷰
 * - GitHub Releases 최신 버전/직접 다운로드 링크 자동 동기화
 */

(() => {
  const REPO = 'zzamjak-cloud/quick-folder';
  const STORAGE_THEME = 'qf-site-theme';
  const lang = document.documentElement.lang.startsWith('ko') ? 'ko' : 'en';

  /* 1. 테마 관리 (기본: 다크, 사용자가 수동 전환 가능) */
  const root = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');

  function applyTheme(theme) {
    root.dataset.theme = theme;
    if (themeBtn) {
      const isLight = theme === 'light';
      themeBtn.setAttribute('aria-pressed', String(isLight));
      themeBtn.setAttribute(
        'aria-label',
        lang === 'ko'
          ? (isLight ? '다크 모드로 전환' : '라이트 모드로 전환')
          : (isLight ? 'Switch to dark mode' : 'Switch to light mode'),
      );
      const sun = themeBtn.querySelector('.icon-sun');
      const moon = themeBtn.querySelector('.icon-moon');
      if (sun && moon) {
        sun.style.display = isLight ? 'none' : 'block';
        moon.style.display = isLight ? 'block' : 'none';
      }
    }
  }

  const savedTheme = (() => {
    try {
      return localStorage.getItem(STORAGE_THEME);
    } catch {
      return null;
    }
  })();

  applyTheme(savedTheme || 'dark');

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = root.dataset.theme === 'light' ? 'dark' : 'light';
      applyTheme(next);
      try {
        localStorage.setItem(STORAGE_THEME, next);
      } catch {
        // 스토리지 차단 환경 무시
      }
    });
  }

  /* 2. 원클릭 명령어 복사 버튼 */
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.getAttribute('data-copy');
      if (!text) return;
      const orig = btn.dataset.origLabel || btn.textContent;
      btn.dataset.origLabel = orig;

      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }

      btn.classList.add('copied');
      btn.textContent = lang === 'ko' ? '복사됨!' : 'Copied!';
      window.setTimeout(() => {
        btn.classList.remove('copied');
        btn.textContent = orig;
      }, 1800);
    });
  });

  /* 3. 히어로 쇼케이스 영상 제어 + prefers-reduced-motion 존중 */
  const heroVideo = document.getElementById('hero-video');
  const togglePlayBtn = document.getElementById('hero-play-toggle');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function updatePlayButton() {
    if (!heroVideo || !togglePlayBtn) return;
    const paused = heroVideo.paused;
    togglePlayBtn.textContent = paused
      ? (lang === 'ko' ? '▶ 재생' : '▶ Play')
      : (lang === 'ko' ? '⏸ 일시정지' : '⏸ Pause');
    togglePlayBtn.setAttribute('aria-pressed', String(!paused));
  }

  if (heroVideo) {
    if (reducedMotion.matches) {
      heroVideo.removeAttribute('autoplay');
      heroVideo.pause();
    }
    reducedMotion.addEventListener('change', (e) => {
      if (e.matches) {
        heroVideo.pause();
        updatePlayButton();
      }
    });
    heroVideo.addEventListener('play', updatePlayButton);
    heroVideo.addEventListener('pause', updatePlayButton);
    updatePlayButton();

    if (togglePlayBtn) {
      togglePlayBtn.addEventListener('click', () => {
        if (heroVideo.paused) {
          heroVideo.play().catch(() => {});
        } else {
          heroVideo.pause();
        }
      });
    }

    // 히어로 하단 챕터 칩 클릭 시 해당 타임스탬프로 이동
    document.querySelectorAll('[data-seek]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const sec = Number(chip.getAttribute('data-seek'));
        if (!Number.isNaN(sec)) {
          heroVideo.currentTime = sec;
          heroVideo.play().catch(() => {});
        }
      });
    });
  }

  /* 4. 쇼케이스 카드 GIF / 고해상도 스틸 전환 + 네이티브 <dialog> 라이트박스 */
  const lightbox = document.getElementById('media-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');

  function openLightbox(src, alt, title) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = alt || '';
    if (lightboxTitle) lightboxTitle.textContent = title || alt || 'Preview';
    lightbox.showModal();
  }

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) lightbox.close();
    });
  }

  document.querySelectorAll('.media-card').forEach((card) => {
    const gifBtn = card.querySelector('[data-media-mode="gif"]');
    const stillBtn = card.querySelector('[data-media-mode="still"]');
    const zoomBtn = card.querySelector('.zoom-btn');
    const viewport = card.querySelector('.media-viewport');
    const gifImg = card.querySelector('.media-gif');
    const stillImg = card.querySelector('.media-still');

    function setMode(mode) {
      card.dataset.mode = mode;
      if (gifBtn) gifBtn.setAttribute('aria-pressed', String(mode === 'gif'));
      if (stillBtn) stillBtn.setAttribute('aria-pressed', String(mode === 'still'));
    }

    if (reducedMotion.matches) {
      setMode('still');
    }

    if (gifBtn) gifBtn.addEventListener('click', () => setMode('gif'));
    if (stillBtn) stillBtn.addEventListener('click', () => setMode('still'));

    const triggerZoom = () => {
      const activeImg = card.dataset.mode === 'still' ? stillImg : gifImg;
      if (activeImg) {
        openLightbox(activeImg.src, activeImg.alt, card.dataset.title || activeImg.alt);
      }
    };

    if (zoomBtn) zoomBtn.addEventListener('click', triggerZoom);
    if (viewport) viewport.addEventListener('click', triggerZoom);
  });

  /* 5. QuickFolder 실제 10종 테마 프리셋 인터랙티브 체험 */
  const THEME_PRESETS = [
    { id: 'navy', bg: '#0f172a', surface: '#1e293b', text: '#f1f5f9', accent: '#3b82f6' },
    { id: 'graphite', bg: '#0b0f19', surface: '#171f30', text: '#f1f5f9', accent: '#22c55e' },
    { id: 'slate', bg: '#111827', surface: '#1f2937', text: '#f9fafb', accent: '#a855f7' },
    { id: 'purple', bg: '#120a2a', surface: '#211547', text: '#f5f3ff', accent: '#ec4899' },
    { id: 'forest', bg: '#081c15', surface: '#123328', text: '#ecfdf5', accent: '#10b981' },
    { id: 'macos-dark', bg: '#1e1e1e', surface: '#2b2b2b', text: '#f5f5f5', accent: '#0a84ff' },
    { id: 'macos-light', bg: '#f5f5f5', surface: '#ffffff', text: '#111827', accent: '#007aff' },
    { id: 'windows-light', bg: '#f3f3f3', surface: '#ffffff', text: '#111827', accent: '#005fb8' },
  ];

  const miniPreview = document.getElementById('mini-theme-preview');
  const swatchBtns = document.querySelectorAll('.swatch-btn[data-preset]');

  function applyMiniTheme(presetId) {
    const p = THEME_PRESETS.find((item) => item.id === presetId) || THEME_PRESETS[0];
    if (!miniPreview) return;
    miniPreview.style.backgroundColor = p.bg;
    miniPreview.style.color = p.text;
    miniPreview.querySelectorAll('.mini-sidebar, .mini-main').forEach((el) => {
      el.style.backgroundColor = p.surface;
    });
    miniPreview.querySelectorAll('.mini-pill.active').forEach((el) => {
      el.style.backgroundColor = p.accent;
      el.style.color = '#ffffff';
    });
    miniPreview.querySelectorAll('.mini-file').forEach((el) => {
      el.style.backgroundColor = p.bg;
      el.style.border = `1px solid ${p.accent}44`;
    });
    swatchBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.preset === p.id));
    });
  }

  swatchBtns.forEach((btn) => {
    btn.addEventListener('click', () => applyMiniTheme(btn.dataset.preset));
  });
  if (miniPreview) applyMiniTheme('navy');

  /* 6. 사용자 OS 감지 → 해당 다운로드 카드 및 히어로 버튼 강조 */
  const ua = navigator.userAgent.toLowerCase();
  const isWin = ua.includes('win');
  const osCard = isWin ? 'windows' : 'macos';
  const recCard = document.querySelector(`.dl-card[data-os="${osCard}"]`);
  if (recCard) recCard.classList.add('recommended');
  if (isWin) {
    const heroMac = document.querySelector('.hero-cta [data-dl-macos]');
    const heroWin = document.querySelector('.hero-cta [data-dl-windows]');
    if (heroMac && heroWin) {
      heroMac.classList.replace('btn-primary', 'btn-secondary');
      heroWin.classList.replace('btn-secondary', 'btn-primary');
    }
  }

  /* 7. GitHub Releases 최신 버전 & 직접 다운로드 링크 동기화 */
  fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
    headers: { Accept: 'application/vnd.github+json' },
  })
    .then((res) => (res.ok ? res.json() : null))
    .then((release) => {
      if (!release || !release.tag_name) return;
      document.querySelectorAll('[data-release-version]').forEach((el) => {
        el.textContent = release.tag_name;
      });
      const assets = Array.isArray(release.assets) ? release.assets : [];
      const dmg = assets.find((a) => /\.dmg$/i.test(a.name));
      const exe = assets.find((a) => /-setup\.exe$/i.test(a.name) || /\.exe$/i.test(a.name));
      if (dmg) {
        document.querySelectorAll('[data-dl-macos]').forEach((el) => {
          el.href = dmg.browser_download_url;
        });
      }
      if (exe) {
        document.querySelectorAll('[data-dl-windows]').forEach((el) => {
          el.href = exe.browser_download_url;
        });
      }
    })
    .catch(() => {
      // 오프라인 또는 레이트리밋 시 기본 Releases/latest 링크 유지
    });

  /* 8. 스크롤 리빌 애니메이션 (뷰포트 밖 요소만 부드럽게 등장) */
  if (!reducedMotion.matches && 'IntersectionObserver' in window) {
    const vh = window.innerHeight || 900;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove('fade-ready');
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.04, rootMargin: '60px 0px -20px 0px' },
    );
    document.querySelectorAll('.reveal').forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top > vh + 40) {
        el.classList.add('fade-ready');
        observer.observe(el);
      } else {
        el.classList.add('is-visible');
      }
    });
  }
})();
