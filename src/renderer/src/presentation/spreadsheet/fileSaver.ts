/** Texto (CSV) ou bytes (Excel). */
export type FileContent = string | Uint8Array;

/** Porta para entregar um arquivo ao usuário. No navegador/Electron vira um download. */
export interface FileSaver {
  save(fileName: string, content: FileContent, mimeType: string): void;
}

export class BrowserFileSaver implements FileSaver {
  save(fileName: string, content: FileContent, mimeType: string): void {
    const blob =
      typeof content === 'string'
        ? new Blob([content], { type: `${mimeType};charset=utf-8` })
        : new Blob([content.slice()], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
  }
}
