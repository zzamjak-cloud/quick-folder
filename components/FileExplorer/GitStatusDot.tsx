import React from 'react';
import { GitFileStatus, useGitFileStatus } from '../../utils/gitStatusStore';

const STATUS_STYLE: Record<GitFileStatus, { color: string; label: string }> = {
  modified: { color: '#f59e0b', label: 'Git: modified' },
  added: { color: '#22c55e', label: 'Git: added' },
  untracked: { color: '#38bdf8', label: 'Git: untracked' },
  conflict: { color: '#ef4444', label: 'Git: conflict' },
};

/** 파일·폴더의 Git 상태 점. 상태가 없으면 아무것도 그리지 않는다. */
export default function GitStatusDot({ path, className }: { path: string; className?: string }) {
  const status = useGitFileStatus(path);
  if (!status) return null;
  const { color, label } = STATUS_STYLE[status];
  return (
    <span
      className={className}
      title={label}
      data-git-status={status}
      style={{
        width: 7,
        height: 7,
        borderRadius: '50%',
        backgroundColor: color,
        boxShadow: '0 0 0 1px rgba(0,0,0,0.45)',
        flexShrink: 0,
        display: 'inline-block',
      }}
    />
  );
}
