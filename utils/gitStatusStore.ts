import { useSyncExternalStore } from 'react';
import { getFileName, getParentDir } from './pathUtils.ts';

export type GitFileStatus = 'modified' | 'added' | 'untracked' | 'conflict';

export interface GitDirStatus {
  branch: string | null;
  statuses: Record<string, string>;
}

// 폴더 경로 → Git 상태. 카드마다 props로 내리지 않고 필요한 컴포넌트가 직접 구독한다.
const MAX_DIRS = 50;
const byDir = new Map<string, GitDirStatus>();
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setGitDirStatus(dir: string, status: GitDirStatus | null): void {
  byDir.delete(dir);
  if (status) {
    // git은 NFC로, macOS 파일 목록은 NFD로 이름을 줄 수 있어 NFC로 맞춘다
    const statuses: Record<string, string> = {};
    for (const [name, value] of Object.entries(status.statuses)) statuses[name.normalize('NFC')] = value;
    byDir.set(dir, { branch: status.branch, statuses });
    if (byDir.size > MAX_DIRS) byDir.delete(byDir.keys().next().value as string);
  }
  listeners.forEach(listener => listener());
}

export function getGitFileStatus(path: string): GitFileStatus | undefined {
  const status = byDir.get(getParentDir(path))?.statuses[getFileName(path).normalize('NFC')];
  return status as GitFileStatus | undefined;
}

export function useGitFileStatus(path: string): GitFileStatus | undefined {
  return useSyncExternalStore(subscribe, () => getGitFileStatus(path));
}

export function useGitBranch(dir: string): string | null {
  return useSyncExternalStore(subscribe, () => byDir.get(dir)?.branch ?? null);
}
