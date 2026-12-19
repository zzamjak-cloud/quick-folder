import { runCommand, runDirectCommand } from '../tauriCommandRunner.ts';

export interface OfficeSheet {
  name: string;
  rows: string[][];
  truncated: boolean;
}

/** sheets(스프레드시트) 또는 text(워드 문서) 중 하나만 채워진다 */
export interface OfficePreview {
  sheets: OfficeSheet[];
  text: string | null;
}

export const previewCommands = {
  readOfficePreview(path: string) {
    return runCommand<OfficePreview>('read_office_preview', { path });
  },
  quickLook(path: string) {
    return runDirectCommand<void>('quick_look', { path });
  },
  extractHwpText(path: string) {
    return runCommand<string>('extract_hwp_text', { path });
  },
  getFileIcon(path: string, size: number, isDirHint?: boolean) {
    return runCommand<string | null>('get_file_icon', {
      path,
      size,
      ...(isDirHint === undefined ? {} : { isDirHint }),
    });
  },
  getFontInfo<T>(path: string) {
    return runCommand<T>('get_font_info', { path });
  },
  readFontBytes(path: string) {
    return runCommand<string>('read_font_bytes', { path });
  },
};
