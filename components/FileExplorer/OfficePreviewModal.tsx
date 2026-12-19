import React, { useEffect, useState } from 'react';
import { ThemeVars } from './types';
import { getFileName } from '../../utils/pathUtils';
import { tauriCommands } from '../../utils/tauriCommands';
import type { OfficePreview } from '../../utils/tauriCommandDomains/previewCommands';

interface OfficePreviewModalProps {
  path: string;
  themeVars: ThemeVars | null;
  onClose: () => void;
}

/**
 * 오피스 문서 미리보기 모달 (Windows용 — macOS는 Quick Look이 처리).
 * 스프레드시트는 시트별 표, 워드 문서는 본문 텍스트를 보여준다.
 * ESC / 외부 클릭 / Space 로 닫기
 */
export default function OfficePreviewModal({ path, themeVars, onClose }: OfficePreviewModalProps) {
  const fileName = getFileName(path);
  const [data, setData] = useState<OfficePreview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sheetIndex, setSheetIndex] = useState(0);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handler, true);
    return () => window.removeEventListener('keydown', handler, true);
  }, [onClose]);

  useEffect(() => {
    let cancelled = false;
    setData(null);
    setError(null);
    setSheetIndex(0);
    tauriCommands.readOfficePreview(path)
      .then(result => { if (!cancelled) setData(result); })
      .catch(e => { if (!cancelled) setError(typeof e === 'string' ? e : (e?.message ?? '미리보기 실패')); });
    return () => { cancelled = true; };
  }, [path]);

  const text = themeVars?.text ?? '#e5e7eb';
  const muted = themeVars?.muted ?? '#94a3b8';
  const surface = themeVars?.surface ?? '#111827';
  const surface2 = themeVars?.surface2 ?? '#1f2937';
  const border = themeVars?.border ?? '#334155';
  const accent = themeVars?.accent ?? '#3b82f6';
  const sheet = data?.sheets[sheetIndex];

  return (
    <div
      className="fixed inset-0 z-[9998] flex items-center justify-center"
      data-office-preview="true"
      style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}
      onClick={onClose}
    >
      <div
        className="relative flex flex-col rounded-lg overflow-hidden shadow-2xl"
        style={{ backgroundColor: surface2, border: `1px solid ${border}`, width: '80vw', maxWidth: 1100, height: '85vh' }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-2 shrink-0" style={{ borderBottom: `1px solid ${border}` }}>
          <span className="text-sm font-medium truncate" style={{ color: text }}>{fileName}</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => { tauriCommands.openFolder(path).catch(console.error); }}
              className="px-2.5 py-1 text-xs rounded-md transition-colors hover:opacity-80"
              style={{ backgroundColor: accent, color: '#000', fontWeight: 600, cursor: 'pointer', border: 'none' }}
            >
              기본 앱으로 열기
            </button>
            <button
              onClick={onClose}
              className="text-lg px-2 hover:opacity-70"
              style={{ color: muted, background: 'none', border: 'none', cursor: 'pointer' }}
              title="닫기 (ESC)"
            >
              ✕
            </button>
          </div>
        </div>

        {data && data.sheets.length > 1 && (
          <div className="flex gap-1 px-3 py-1.5 shrink-0 overflow-x-auto" style={{ borderBottom: `1px solid ${border}` }}>
            {data.sheets.map((s, i) => (
              <button
                key={`${s.name}-${i}`}
                onClick={() => setSheetIndex(i)}
                className="px-2 py-0.5 text-xs rounded whitespace-nowrap"
                style={{
                  color: i === sheetIndex ? text : muted,
                  backgroundColor: i === sheetIndex ? surface : 'transparent',
                  border: `1px solid ${i === sheetIndex ? accent : 'transparent'}`,
                  cursor: 'pointer',
                }}
              >
                {s.name}
              </button>
            ))}
          </div>
        )}

        <div className="flex-1 overflow-auto" style={{ backgroundColor: surface }}>
          {error ? (
            <div className="flex items-center justify-center h-full px-6 text-center text-sm" style={{ color: '#fbbf24' }}>{error}</div>
          ) : !data ? (
            <div className="flex items-center justify-center h-full text-sm" style={{ color: muted }}>로딩 중...</div>
          ) : data.text != null ? (
            <pre className="px-6 py-5 text-sm leading-relaxed whitespace-pre-wrap break-words" style={{ color: text, fontFamily: 'inherit' }}>
              {data.text}
            </pre>
          ) : sheet ? (
            <>
              <table className="text-xs" style={{ color: text, borderCollapse: 'collapse' }}>
                <tbody>
                  {sheet.rows.map((row, ri) => (
                    <tr key={ri}>
                      <td className="px-2 py-1 text-right select-none" style={{ color: muted, border: `1px solid ${border}`, backgroundColor: surface2 }}>{ri + 1}</td>
                      {row.map((cell, ci) => (
                        <td key={ci} className="px-2 py-1 whitespace-nowrap" style={{ border: `1px solid ${border}`, maxWidth: 360, overflow: 'hidden', textOverflow: 'ellipsis' }} title={cell}>
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              {sheet.truncated && (
                <div className="px-3 py-2 text-xs" style={{ color: muted }}>일부만 표시했습니다. 전체는 기본 앱으로 열어 확인하세요.</div>
              )}
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-sm" style={{ color: muted }}>표시할 내용이 없습니다.</div>
          )}
        </div>
      </div>
    </div>
  );
}
