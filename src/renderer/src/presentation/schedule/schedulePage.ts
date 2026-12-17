/** Quantidades de colaboradores por página na escala semanal. */
export const SCHEDULE_PAGE_SIZES = [10, 40, 100] as const;

export const DEFAULT_SCHEDULE_PAGE_SIZE = SCHEDULE_PAGE_SIZES[0];

export type SchedulePageSize = (typeof SCHEDULE_PAGE_SIZES)[number];

export function isSchedulePageSize(value: number): value is SchedulePageSize {
  return (SCHEDULE_PAGE_SIZES as readonly number[]).includes(value);
}

/** Garante uma página que ainda tem linhas, ou zero quando a lista está vazia. */
export function clampSchedulePage(page: number, rowCount: number, pageSize: number): number {
  if (rowCount <= 0 || pageSize <= 0) {
    return 0;
  }
  const lastPage = Math.ceil(rowCount / pageSize) - 1;
  return Math.min(Math.max(0, Math.trunc(page)), lastPage);
}

/** Recorte da página pedida, já dentro dos limites. */
export function schedulePageRows<T>(
  rows: readonly T[],
  page: number,
  pageSize: number,
): readonly T[] {
  const size = pageSize > 0 ? pageSize : DEFAULT_SCHEDULE_PAGE_SIZE;
  const current = clampSchedulePage(page, rows.length, size);
  const start = current * size;
  return rows.slice(start, start + size);
}
