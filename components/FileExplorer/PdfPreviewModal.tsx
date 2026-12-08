import React, { useEffect, useRef, useState, useCallback } from 'react';
import { convertFileSrc } from '@tauri-apps/api/core';
import { ThemeVars } from '../../types';
import { getFileName } from '../../utils/pathUtils';
import { useEscapeKey } from './hooks/useEscapeKey';
import type { TranslationKey } from '../../utils/i18n';

type PdfJsLib = typeof import('pdfjs-dist');
type PDFDocumentProxy = import('pdfjs-dist').PDFDocumentProxy;
type PDFRenderTask = import('pdfjs-dist').RenderTask;

let pdfJsPromise: Promise<PdfJsLib> | null = null;

async function loadPdfJs(): Promise<PdfJsLib> {
  if (!pdfJsPromise) {
    pdfJsPromise = Promise.all([
      import('pdfjs-dist'),
      import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
    ]).then(([pdfjsLib, workerModule]) => {
      pdfjsLib.GlobalWorkerOptions.workerSrc = workerModule.default;
      return pdfjsLib;
    });
  }
  return pdfJsPromise;
}

/** vite.config.ts의 pdfjsAssetsPlugin이 제공하는 pdf.js 런타임 데이터 경로 (끝 슬래시 필수) */
function pdfjsAssetUrl(dir: string): string {
  return new URL(`pdfjs-assets/${dir}/`, document.baseURI).href;
}

/** 맞춤 모드 타입 */
type FitMode = 'width' | 'page' | 'none';

interface PdfPreviewModalProps {
  path: string;
  onClose: () => void;
  themeVars: ThemeVars | null;
  t: (key: TranslationKey) => string;
}

/**
 * PDF 파일을 PDF.js Canvas로 렌더링하는 미리보기 모달.
 * 플랫폼(Windows/macOS) 무관하게 동일한 UI 제공.
 * 페이지 탐색, 줌 조절, 너비/페이지 맞춤 기능 포함.
 */
export default function PdfPreviewModal({ path, onClose, themeVars, t }: PdfPreviewModalProps) {
  const fileName = getFileName(path);

  // PDF 문서 및 페이지 상태
  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageInput, setPageInput] = useState('1');

  // 줌 및 맞춤 모드 상태
  const [scale, setScale] = useState(1.0);
  const [fitMode, setFitMode] = useState<FitMode>('page');

  // 로딩 상태
  const [loading, setLoading] = useState(true);

  // Canvas 및 컨테이너 ref
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // 현재 진행 중인 렌더 태스크 ref (중복 렌더 방지)
  const renderTaskRef = useRef<PDFRenderTask | null>(null);
  // 겹친 렌더 호출 중 최신 것만 캔버스를 건드리게 하는 순번 (리사이즈 드래그 시 다발 호출)
  const renderSeqRef = useRef(0);
  // 오버레이에서 시작된 클릭만 닫기로 처리 (창 크기 조절 드래그가 밖에서 끝나도 닫히지 않게)
  const overlayPressRef = useRef(false);

  useEscapeKey(onClose);

  // PDF 문서 로드
  useEffect(() => {
    setLoading(true);
    let cancelled = false;
    let loadingTask: ReturnType<PdfJsLib['getDocument']> | null = null;
    let loadedDoc: PDFDocumentProxy | null = null;

    (async () => {
      try {
        const pdfjsLib = await loadPdfJs();
        if (cancelled) return;
        const url = convertFileSrc(path);
        loadingTask = pdfjsLib.getDocument({
          url,
          // 비임베드 CJK 폰트(KSC-EUC-H 등)는 CMap이 없으면 텍스트가 전혀 렌더링되지 않는다.
          cMapUrl: pdfjsAssetUrl('cmaps'),
          cMapPacked: true,
          standardFontDataUrl: pdfjsAssetUrl('standard_fonts'),
          wasmUrl: pdfjsAssetUrl('wasm'),
          iccUrl: pdfjsAssetUrl('iccs'),
        });
        const doc = await loadingTask.promise;
        if (cancelled) {
          await doc.destroy();
          return;
        }
        loadedDoc = doc;
        setPdfDoc(doc);
        setTotalPages(doc.numPages);
        setCurrentPage(1);
        setPageInput('1');
      } catch {
        // 로딩 오류는 기존 UI와 동일하게 로딩 상태만 해제한다.
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      // 컴포넌트 언마운트 또는 path 변경 시 로딩 취소 및 문서 해제
      cancelled = true;
      loadingTask?.destroy();
      loadedDoc?.destroy();
    };
  }, [path]);

  /**
   * 스케일을 계산한다.
   * fitMode에 따라 컨테이너 크기 기반으로 자동 계산하거나 scale 직접 사용.
   */
  const manualScale = fitMode === 'none' ? scale : null;
  const computeScale = useCallback(
    (pageWidth: number, pageHeight: number): number => {
      if (manualScale !== null) return manualScale;
      const container = containerRef.current;
      if (!container) return 1;
      const w = container.clientWidth;
      const h = container.clientHeight;

      if (fitMode === 'width') {
        return (w - 32) / pageWidth;
      }
      return Math.min((w - 32) / pageWidth, (h - 32) / pageHeight);
    },
    [fitMode, manualScale]
  );

  /**
   * 지정한 페이지를 Canvas에 렌더링한다.
   * 이전 렌더 태스크가 진행 중이면 취소 후 새 태스크 시작.
   */
  const renderPage = useCallback(
    async (doc: PDFDocumentProxy, pageNum: number) => {
      if (!canvasRef.current) return;
      const seq = ++renderSeqRef.current;

      const page = await doc.getPage(pageNum);
      if (seq !== renderSeqRef.current) return;
      const { width: pw, height: ph } = page.getViewport({ scale: 1 });
      const computedScale = Math.max(0.1, computeScale(pw, ph));
      // 맞춤 모드에서도 실제 배율을 표시하고, 이후 수동 줌이 이 값에서 이어지게 한다.
      if (fitMode !== 'none') setScale(computedScale);
      const viewport = page.getViewport({ scale: computedScale });

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // 같은 캔버스에 render가 겹치면 pdf.js가 예외를 던지므로 크기 변경 직전에 취소한다.
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
        renderTaskRef.current = null;
      }

      // HiDPI(Retina)에서 글자가 흐려지지 않도록 물리 픽셀 기준으로 렌더링한다.
      // 대형 확대 시 캔버스 픽셀 한도(약 33M)를 넘지 않도록 배율을 제한한다.
      const maxPixels = 32_000_000;
      const area = viewport.width * viewport.height;
      const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, Math.sqrt(maxPixels / area)));
      canvas.width = Math.floor(viewport.width * dpr);
      canvas.height = Math.floor(viewport.height * dpr);
      canvas.style.width = `${Math.floor(viewport.width)}px`;
      canvas.style.height = `${Math.floor(viewport.height)}px`;

      const renderTask = page.render({
        canvasContext: ctx,
        viewport,
        canvas,
        transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined,
      });
      renderTaskRef.current = renderTask;

      try {
        await renderTask.promise;
      } catch (err: unknown) {
        // RenderingCancelledException은 정상적인 취소이므로 무시
        if (err instanceof Error && err.name === 'RenderingCancelledException') {
          return;
        }
        // 그 외 오류는 콘솔에 출력
        console.error('PDF 렌더 오류:', err);
      }
    },
    [computeScale, fitMode]
  );

  // 페이지 또는 스케일 변경 시 재렌더
  useEffect(() => {
    if (pdfDoc) {
      renderPage(pdfDoc, currentPage);
    }
  }, [pdfDoc, currentPage, renderPage]);

  // 컨테이너 크기 변화 감지 → fitMode가 none이 아니면 재렌더
  useEffect(() => {
    const container = containerRef.current;
    if (!container || !pdfDoc) return;

    let frame = 0;
    const observer = new ResizeObserver(() => {
      if (fitMode === 'none') return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => renderPage(pdfDoc, currentPage));
    });
    observer.observe(container);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [pdfDoc, currentPage, fitMode, renderPage]);

  /** 이전 페이지로 이동 */
  const goToPrevPage = () => {
    const next = Math.max(1, currentPage - 1);
    setCurrentPage(next);
    setPageInput(String(next));
  };

  /** 다음 페이지로 이동 */
  const goToNextPage = () => {
    const next = Math.min(totalPages, currentPage + 1);
    setCurrentPage(next);
    setPageInput(String(next));
  };

  /** 페이지 입력창 확정 처리 */
  const handlePageInputCommit = () => {
    const num = parseInt(pageInput, 10);
    if (!isNaN(num) && num >= 1 && num <= totalPages) {
      setCurrentPage(num);
    } else {
      setPageInput(String(currentPage));
    }
  };

  /** 줌 퍼센트 증가 (10% 단위) */
  const zoomIn = () => {
    setFitMode('none');
    setScale(prev => Math.min(Math.round((prev + 0.1) * 10) / 10, 5.0));
  };

  /** 줌 퍼센트 감소 (10% 단위) */
  const zoomOut = () => {
    setFitMode('none');
    setScale(prev => Math.max(Math.round((prev - 0.1) * 10) / 10, 0.1));
  };

  /** 너비 맞춤 버튼 토글 */
  const setFitWidth = () => setFitMode('width');

  /** 페이지 맞춤 버튼 토글 */
  const setFitPage = () => setFitMode('page');

  const displayPercent = Math.round(scale * 100);

  // 공통 색상
  const surface2 = themeVars?.surface2 ?? '#1e293b';
  const border = themeVars?.border ?? '#334155';
  const textColor = themeVars?.text ?? '#e5e7eb';
  const mutedColor = themeVars?.muted ?? '#94a3b8';
  const accentColor = themeVars?.accent ?? '#3b82f6';

  // 툴바 버튼 공통 스타일
  const toolbarBtn: React.CSSProperties = {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: mutedColor,
    padding: '2px 6px',
    borderRadius: 4,
    fontSize: 13,
  };

  // active 버튼 스타일 (너비/페이지 맞춤 선택 시)
  const activeBtnStyle = (active: boolean): React.CSSProperties => ({
    ...toolbarBtn,
    color: active ? accentColor : mutedColor,
    fontWeight: active ? 600 : 400,
    borderBottom: active ? `2px solid ${accentColor}` : '2px solid transparent',
  });

  return (
    <div
      className="fixed inset-0 z-[9998] flex items-center justify-center"
      style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
      onMouseDown={e => { overlayPressRef.current = e.target === e.currentTarget; }}
      onClick={e => {
        if (overlayPressRef.current && e.target === e.currentTarget) onClose();
        overlayPressRef.current = false;
      }}
    >
      {/* 화면 전체를 덮지 않는 창 형태. 우하단 모서리로 크기 조절 가능 */}
      <div
        className="flex flex-col rounded-lg shadow-2xl"
        style={{
          backgroundColor: surface2,
          border: `1px solid ${border}`,
          width: 'min(900px, 75vw)',
          height: '85vh',
          minWidth: 420,
          minHeight: 320,
          maxWidth: '96vw',
          maxHeight: '96vh',
          resize: 'both',
          overflow: 'hidden',
        }}
        onClick={e => e.stopPropagation()}
      >
      {/* 헤더: 파일명 + 닫기 버튼 */}
      <div
        className="flex items-center justify-between px-4 py-2 shrink-0"
        style={{
          borderBottom: `1px solid ${border}`,
        }}
      >
        <span className="text-sm font-medium truncate" style={{ color: textColor }}>
          {fileName}
        </span>
        <button
          style={{ ...toolbarBtn, fontSize: 18 }}
          onClick={onClose}
          title={t('pdfPreview.close')}
        >
          ✕
        </button>
      </div>

      {/* 툴바: 페이지 탐색 + 줌 조절 */}
      <div
        className="flex items-center gap-3 px-4 py-1 shrink-0 flex-wrap"
        style={{
          borderBottom: `1px solid ${border}`,
        }}
      >
        {/* 페이지 탐색 */}
        <div className="flex items-center gap-1">
          <button style={toolbarBtn} onClick={goToPrevPage} disabled={currentPage <= 1} title={t('pdfPreview.prevPage')}>
            ◀
          </button>
          <input
            type="text"
            value={pageInput}
            onChange={e => setPageInput(e.target.value)}
            onBlur={handlePageInputCommit}
            onKeyDown={e => { if (e.key === 'Enter') handlePageInputCommit(); }}
            style={{
              width: 36,
              textAlign: 'center',
              background: 'rgba(255,255,255,0.08)',
              border: `1px solid ${border}`,
              borderRadius: 4,
              color: textColor,
              fontSize: 12,
              padding: '1px 4px',
            }}
          />
          <span style={{ color: mutedColor, fontSize: 12 }}>/ {totalPages}</span>
          <button style={toolbarBtn} onClick={goToNextPage} disabled={currentPage >= totalPages} title={t('pdfPreview.nextPage')}>
            ▶
          </button>
        </div>

        {/* 구분선 */}
        <div style={{ width: 1, height: 18, backgroundColor: border }} />

        {/* 맞춤 버튼 */}
        <button style={activeBtnStyle(fitMode === 'width')} onClick={setFitWidth} title={t('pdfPreview.fitWidthTitle')}>
          {t('pdfPreview.fitWidth')}
        </button>
        <button style={activeBtnStyle(fitMode === 'page')} onClick={setFitPage} title={t('pdfPreview.fitPageTitle')}>
          {t('pdfPreview.fitPage')}
        </button>

        {/* 구분선 */}
        <div style={{ width: 1, height: 18, backgroundColor: border }} />

        {/* 줌 조절 */}
        <div className="flex items-center gap-1">
          <button style={toolbarBtn} onClick={zoomOut} title={t('pdfPreview.zoomOut')}>−</button>
          <span style={{ color: mutedColor, fontSize: 12, minWidth: 36, textAlign: 'center' }}>
            {displayPercent}%
          </span>
          <button style={toolbarBtn} onClick={zoomIn} title={t('pdfPreview.zoomIn')}>+</button>
        </div>
      </div>

      {/* PDF 렌더링 영역 */}
      <div
        ref={containerRef}
        className="flex-1 min-h-0 overflow-auto flex items-start"
        style={{ backgroundColor: '#525659', padding: 16 }}
      >
        {loading ? (
          // 로딩 중 표시
          <div
            className="flex items-center justify-center w-full h-full"
            style={{ color: mutedColor, fontSize: 14 }}
          >
            {t('pdfPreview.loading')}
          </div>
        ) : (
          // PDF.js Canvas 출력
          <canvas
            ref={canvasRef}
            style={{
              display: 'block',
              flexShrink: 0,
              // justify-center 대신 auto 마진: 확대 시 왼쪽이 잘려 스크롤 불가해지는 문제 방지
              margin: '0 auto',
              boxShadow: '0 4px 24px rgba(0,0,0,0.5)',
            }}
          />
        )}
      </div>
      </div>
    </div>
  );
}
