import { useEffect } from 'react';
import { FileEntry } from '../../../types';
import { tauriCommands } from '../../../utils/tauriCommands';
import { setGitDirStatus } from '../../../utils/gitStatusStore';
import { isArchiveVirtualPath, isCloudPath } from '../../../utils/pathUtils';
import { RECENT_PATH, SYSTEM_ROOT_PATH } from '../constants';

/**
 * 현재 폴더의 Git 상태를 스토어에 채운다.
 * 목록이 바뀔 때와 창 포커스 복귀 때(커밋·스테이징은 목록을 바꾸지 않음) 다시 조회한다.
 */
export function useGitStatusLoader(currentPath: string, entries: FileEntry[]): void {
  useEffect(() => {
    if (
      !currentPath ||
      currentPath === RECENT_PATH ||
      currentPath === SYSTEM_ROOT_PATH ||
      isArchiveVirtualPath(currentPath) ||
      isCloudPath(currentPath)
    ) return;

    let cancelled = false;
    const load = () => {
      tauriCommands.getGitStatus(currentPath)
        .then(status => { if (!cancelled) setGitDirStatus(currentPath, status); })
        .catch(() => {});
    };
    const timer = window.setTimeout(load, 400);
    window.addEventListener('focus', load);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.removeEventListener('focus', load);
    };
  }, [currentPath, entries]);
}
