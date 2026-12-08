import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { invoke, Channel } from '@tauri-apps/api/core';
import { ArrowUpRight, GripVertical, Trash2, X } from 'lucide-react';
import { getFileName } from '../utils/pathUtils';
import { tauriCommands } from '../utils/tauriCommands';
import { createFileDragImage, FileTypeIcon, iconColor } from './FileExplorer/fileUtils';
import type { TranslationKey } from '../utils/i18n';

type DragCallbackResult = {
  result: 'Dropped' | 'Cancel' | string;
  // CG 글로벌 top-left 좌표계의 드롭 지점 (drag 플러그인이 변환해서 전달)
  cursorPos?: { x: number; y: number };
};

interface TempFileTrayProps {
  paths: string[];
  onRemove: (paths: string[], source: 'trash' | 'drag', dropTargetPid?: number | null) => void;
  onClear: () => void;
  onError?: (message: string) => void;
  t: (key: TranslationKey) => string;
}

const IMAGE_EXTS = new Set(['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'tif', 'tiff', 'heic', 'heif', 'avif']);
const VIDEO_EXTS = new Set(['mp4', 'mov', 'm4v', 'avi', 'mkv', 'webm']);
const ARCHIVE_EXTS = new Set(['zip', 'rar', '7z', 'tar', 'gz']);
const CODE_EXTS = new Set(['js', 'jsx', 'ts', 'tsx', 'json', 'html', 'css', 'scss', 'py', 'rs', 'go', 'java', 'kt', 'swift', 'c', 'cpp', 'h', 'hpp', 'cs', 'sh']);
const DOC_EXTS = new Set(['pdf', 'doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx', 'txt', 'md', 'rtf']);

function getExtension(path: string) {
  const name = getFileName(path);
  const dot = name.lastIndexOf('.');
  return dot >= 0 ? name.slice(dot + 1).toLowerCase() : '';
}

function getFileType(path: string) {
  const ext = getExtension(path);
  if (IMAGE_EXTS.has(ext)) return 'image';
  if (VIDEO_EXTS.has(ext)) return 'video';
  if (ARCHIVE_EXTS.has(ext)) return 'archive';
  if (CODE_EXTS.has(ext)) return 'code';
  if (DOC_EXTS.has(ext)) return 'document';
  return 'other';
}

function formatMessage(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_match, key) => String(values[key] ?? ''));
}

function TrayThumbnail({ path }: { path: string }) {
  const fileType = useMemo(() => getFileType(path), [path]);
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    setSrc(null);
    const cmd = fileType === 'image'
      ? 'get_file_thumbnail'
      : fileType === 'video'
        ? 'get_video_thumbnail'
        : 'get_file_icon';

    let cancelled = false;
    invoke<string | null>(cmd, { path, size: 160 })
      .then((b64) => {
        if (!cancelled && b64) setSrc(`data:image/png;base64,${b64}`);
      })
      .catch(() => { if (!cancelled) setSrc(null); });

    return () => { cancelled = true; };
  }, [fileType, path]);

  if (src) {
    return (
      <img
        src={src}
        alt=""
        draggable={false}
        className="h-full w-full rounded object-cover"
      />
    );
  }

  return (
    <div
      className="flex h-full w-full items-center justify-center rounded bg-[var(--qf-surface)]"
      style={{ color: iconColor(fileType, getFileName(path)) }}
    >
      <FileTypeIcon fileType={fileType} fileName={getFileName(path)} size={34} />
    </div>
  );
}

export default function TempFileTray({ paths, onRemove, onClear, onError, t }: TempFileTrayProps) {
  const fileCountLabel = formatMessage(t('tempTray.fileCount'), { count: paths.length });

  const startDrag = useCallback((e: React.MouseEvent, dragPaths: string[]) => {
    if (e.button !== 0 || dragPaths.length === 0) return;
    e.preventDefault();
    e.stopPropagation();

    const startX = e.clientX;
    const startY = e.clientY;
    const sourceElement = e.currentTarget as HTMLElement;
    let started = false;
    let onMove: (ev: MouseEvent) => void;
    let onUp: () => void;

    const cleanup = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };

    onMove = (ev: MouseEvent) => {
      if (started) return;
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (Math.sqrt(dx * dx + dy * dy) < 5) return;
      started = true;
      cleanup();

      const onEvent = new Channel<DragCallbackResult>((event) => {
        void (async () => {
          // 드롭 대상 앱이 operation을 보고하지 않으면 macOS가 Cancel로 판정하므로,
          // 드롭 지점에 다른 앱 창이 있으면 배출 성공으로 간주한다.
          // 커서를 던지듯 옮겨도 정확하도록 조회 시점 커서가 아닌 드롭 좌표를 사용한다.
          let dropTargetPid: number | null = null;
          try {
            const pos = event.cursorPos;
            dropTargetPid = await invoke<number | null>('get_app_pid_under_cursor', {
              point: typeof pos?.x === 'number' && typeof pos?.y === 'number' ? [pos.x, pos.y] : null,
            });
          } catch {
            dropTargetPid = null;
          }
          if (event.result === 'Dropped' || dropTargetPid !== null) {
            onRemove(dragPaths, 'drag', dropTargetPid);
          }
        })();
      });
      const image = createFileDragImage(dragPaths, sourceElement);

      tauriCommands.startFileDrag(dragPaths, image, onEvent)
        .catch((err) => {
          console.error('트레이 OS 드래그 실패:', err);
          onError?.(t('tempTray.error.dragStartFailed'));
        });
    };

    onUp = () => cleanup();

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }, [onError, onRemove, t]);

  return (
    <div className="flex-1 min-h-0 overflow-hidden bg-[var(--qf-bg)]">
      <div className="h-full w-full p-2">
        <div className="flex h-full w-full flex-col rounded-md border border-[var(--qf-border)] bg-[var(--qf-surface)] shadow-2xl">
          <div className="flex items-center justify-between border-b border-[var(--qf-border)] px-3 py-2">
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[var(--qf-text)]">{t('tempTray.title')}</div>
              <div className="text-[11px] text-[var(--qf-muted)]">{fileCountLabel}</div>
            </div>
            <button
              type="button"
              className="rounded p-1 text-[var(--qf-muted)] hover:bg-[var(--qf-surface-hover)] hover:text-[var(--qf-text)]"
              onClick={onClear}
              title={t('common.close')}
            >
              <X size={16} />
            </button>
          </div>

          <div
            className="m-3 flex cursor-grab items-center gap-2 rounded-md border border-dashed border-[var(--qf-accent-50)] bg-[var(--qf-accent-20)] px-3 py-2 active:cursor-grabbing"
            onMouseDown={(e) => startDrag(e, paths)}
            title={t('tempTray.dragAllTitle')}
          >
            <GripVertical size={16} className="shrink-0 text-[var(--qf-accent)]" />
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-semibold text-[var(--qf-text)]">{t('tempTray.allFiles')}</div>
              <div className="text-[11px] text-[var(--qf-muted)]">{fileCountLabel}</div>
            </div>
            <ArrowUpRight size={15} className="shrink-0 text-[var(--qf-muted)]" />
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-3">
            <div className="grid grid-cols-2 gap-2">
              {paths.map((path) => (
                <div
                  key={path}
                  className="group min-w-0 cursor-grab rounded-md border border-[var(--qf-border)] bg-[var(--qf-surface-2)] p-1.5 active:cursor-grabbing"
                  onMouseDown={(e) => startDrag(e, [path])}
                  title={path}
                >
                  <div className="relative aspect-square overflow-hidden rounded bg-[var(--qf-bg)]">
                    <TrayThumbnail path={path} />
                    <div className="absolute left-1 top-1 rounded bg-black/45 p-0.5 text-white opacity-0 group-hover:opacity-100">
                      <GripVertical size={12} />
                    </div>
                    <button
                      type="button"
                      className="absolute right-1 top-1 rounded bg-black/55 p-1 text-white opacity-0 hover:bg-black/75 group-hover:opacity-100"
                      onMouseDown={(e) => e.stopPropagation()}
                      onClick={() => onRemove([path], 'trash')}
                      title={t('common.remove')}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                  <div className="mt-1 truncate px-0.5 text-[11px] text-[var(--qf-text)]">{getFileName(path)}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end border-t border-[var(--qf-border)] px-3 py-2">
            <button
              type="button"
              className="rounded border border-[var(--qf-border)] px-3 py-1.5 text-xs text-[var(--qf-muted)] hover:bg-[var(--qf-surface-hover)] hover:text-[var(--qf-text)]"
              onClick={onClear}
            >
              {t('common.cancel')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
