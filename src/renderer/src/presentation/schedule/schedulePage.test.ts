import { describe, expect, it } from 'vitest';
import {
  clampSchedulePage,
  DEFAULT_SCHEDULE_PAGE_SIZE,
  schedulePageRows,
  SCHEDULE_PAGE_SIZES,
} from './schedulePage';

const rows = Array.from({ length: 25 }, (_, index) => index + 1);

describe('schedulePageRows', () => {
  it('oferece 10, 40 e 100 itens, começando em 10', () => {
    expect(SCHEDULE_PAGE_SIZES).toEqual([10, 40, 100]);
    expect(DEFAULT_SCHEDULE_PAGE_SIZE).toBe(10);
  });

  it('mostra só a primeira página', () => {
    expect(schedulePageRows(rows, 0, 10)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it('mostra o restante na última página', () => {
    expect(schedulePageRows(rows, 2, 10)).toEqual([21, 22, 23, 24, 25]);
  });

  it('cabe a lista inteira quando a página é maior que ela', () => {
    expect(schedulePageRows(rows, 0, 40)).toEqual(rows);
    expect(schedulePageRows(rows, 0, 100)).toEqual(rows);
  });

  it('volta para a última página válida quando a atual ficou vazia', () => {
    expect(clampSchedulePage(5, 25, 10)).toBe(2);
    expect(schedulePageRows(rows, 5, 10)).toEqual([21, 22, 23, 24, 25]);
  });

  it('trata página negativa e lista vazia como a primeira página', () => {
    expect(clampSchedulePage(-1, 25, 10)).toBe(0);
    expect(schedulePageRows([], 3, 10)).toEqual([]);
  });
});
