import { useMemo, useState } from 'react';
import {
  clampSchedulePage,
  DEFAULT_SCHEDULE_PAGE_SIZE,
  isSchedulePageSize,
  schedulePageRows,
} from './schedulePage';

/** Página corrente da grade. Se a lista encolher, a página volta ao último trecho que ainda tem linhas. */
export function useSchedulePage<T>(rows: readonly T[]): {
  readonly page: number;
  readonly pageSize: number;
  readonly pageRows: readonly T[];
  readonly setPage: (page: number) => void;
  readonly setPageSize: (pageSize: number) => void;
} {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState<number>(DEFAULT_SCHEDULE_PAGE_SIZE);
  const safePage = clampSchedulePage(page, rows.length, pageSize);
  if (page !== safePage) {
    setPage(safePage);
  }
  const pageRows = useMemo(
    () => schedulePageRows(rows, safePage, pageSize),
    [rows, safePage, pageSize],
  );

  return {
    page: safePage,
    pageSize,
    pageRows,
    setPage,
    setPageSize: (next) => {
      if (!isSchedulePageSize(next)) {
        return;
      }
      setPageSize(next);
      setPage(0);
    },
  };
}
