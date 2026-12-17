import * as XLSX from 'xlsx';
import type { ScheduleSheet } from './scheduleCsv';

/** Lê as abas de um .xlsx. Células vazias viram string vazia. */
export function readXlsxSheets(data: ArrayBuffer | Uint8Array): readonly ScheduleSheet[] {
  const bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
  const workbook = XLSX.read(bytes, { type: 'array' });
  return workbook.SheetNames.map((name) => {
    const sheet = workbook.Sheets[name];
    if (sheet === undefined) {
      return { name, rows: [] };
    }
    const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      raw: false,
      defval: '',
    });
    return {
      name,
      rows: rows.map((row) => (Array.isArray(row) ? row.map((cell) => cellText(cell)) : [])),
    };
  });
}

function cellText(value: unknown): string {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return Number.isInteger(value) ? String(value) : String(value);
  }
  if (typeof value === 'string') {
    return value.trim();
  }
  if (typeof value === 'boolean') {
    return value ? 'true' : 'false';
  }
  return '';
}
