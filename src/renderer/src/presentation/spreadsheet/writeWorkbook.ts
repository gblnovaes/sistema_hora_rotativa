import * as XLSX from 'xlsx';
import { isKnownUnit, scheduledUnits } from '@domain/scheduling/Unit';
import type { ScheduleWeekView } from '@presentation/schedule/scheduleGateway';
import { weekRows } from './scheduleCsv';

/** Mesmo tipo que o seletor de arquivo aceita na importação. */
export const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

/** Nomes de aba que a importação reconhece como unidade. */
const SHEET_NAME = {
  ADMINISTRATIVO: 'ADMINISTRATIVO',
  MOOCA: 'MOOCA',
  LOJA_485: 'LOJA 485',
  LOJA_680: 'LOJA 680',
} as const;

const COLUMN_WIDTHS = [14, 36, 22, 14, 14, 14, 14, 14, 14, 14, 16];

function sheetName(unit: string, used: ReadonlySet<string>): string {
  const known = isKnownUnit(unit) ? SHEET_NAME[unit] : unit;
  const base =
    known
      .replace(/[\\/?*[\]:]/g, ' ')
      .trim()
      .slice(0, 31) || 'Unidade';
  let name = base;
  let suffix = 2;
  while (used.has(name)) {
    const tail = ` ${suffix}`;
    name = `${base.slice(0, 31 - tail.length)}${tail}`;
    suffix += 1;
  }
  return name;
}

function unitsIn(weeks: readonly ScheduleWeekView[]): string[] {
  const present = new Set(weeks.flatMap((week) => week.rows.map((row) => row.unit)));
  const ordered = scheduledUnits().filter((unit) => present.has(unit));
  for (const week of weeks) {
    for (const row of week.rows) {
      if (!ordered.includes(row.unit)) {
        ordered.push(row.unit);
      }
    }
  }
  return ordered;
}

function sheetRows(
  unit: string,
  name: string,
  weeks: readonly ScheduleWeekView[],
  shifts: ReadonlyMap<string, string>,
): string[][] {
  const blocks: string[][] = [];
  for (const week of weeks) {
    const rows = week.rows.filter((row) => row.unit === unit);
    if (rows.length === 0) {
      continue;
    }
    if (blocks.length > 0) {
      blocks.push([]);
    }
    blocks.push(...weekRows({ ...week, rows }, shifts, `ESCALA DE TRABALHO 5x2 — ${name}`));
  }
  return blocks;
}

function toBytes(written: unknown): Uint8Array {
  if (written instanceof Uint8Array) {
    return written;
  }
  if (written instanceof ArrayBuffer) {
    return new Uint8Array(written);
  }
  if (Array.isArray(written) && written.every((item) => typeof item === 'number')) {
    return Uint8Array.from(written);
  }
  throw new Error('Não foi possível gerar o Excel.');
}

/**
 * Gera o .xlsx no padrão da importação: uma aba por unidade, com título, período,
 * cabeçalho e Trabalho/Folga/Férias/INSS. Várias semanas viram blocos na mesma aba.
 */
export function buildScheduleWorkbook(
  weeks: readonly ScheduleWeekView[],
  shifts: ReadonlyMap<string, string> = new Map(),
): Uint8Array {
  const book = XLSX.utils.book_new();
  const used = new Set<string>();
  for (const unit of unitsIn(weeks)) {
    const name = sheetName(unit, used);
    used.add(name);
    const sheet = XLSX.utils.aoa_to_sheet(sheetRows(unit, name, weeks, shifts));
    sheet['!cols'] = COLUMN_WIDTHS.map((width) => ({ wch: width }));
    XLSX.utils.book_append_sheet(book, sheet, name);
  }
  return toBytes(XLSX.write(book, { type: 'array', bookType: 'xlsx' }));
}
