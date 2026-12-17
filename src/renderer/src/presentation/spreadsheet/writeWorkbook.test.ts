import { describe, expect, it } from 'vitest';
import { DayAssignment } from '@domain/scheduling/DayAssignment';
import { Unit } from '@domain/scheduling/Unit';
import { WEEK_DAYS, WeekDay } from '@domain/scheduling/WeekDay';
import type { ScheduleRow, ScheduleWeekView } from '@presentation/schedule/scheduleGateway';
import { readXlsxSheets } from './readWorkbook';
import { parseScheduleSheets } from './scheduleCsv';
import { buildScheduleWorkbook } from './writeWorkbook';

function row(
  registration: string,
  unit: Unit,
  days: Readonly<Partial<Record<WeekDay, DayAssignment>>>,
): ScheduleRow {
  return {
    registration,
    name: `Nome ${registration}`,
    unit,
    days: WEEK_DAYS.map((day) => ({
      day,
      assignment: days[day] ?? DayAssignment.Work,
    })),
  };
}

function week(startDate: string, rows: readonly ScheduleRow[]): ScheduleWeekView {
  return { index: 0, startDate, violations: [], rows };
}

describe('buildScheduleWorkbook', () => {
  it('grava uma aba por unidade, no padrão que a importação lê de volta', () => {
    const bytes = buildScheduleWorkbook(
      [
        week('2026-11-09', [
          row('1', Unit.Loja485, {
            [WeekDay.Sunday]: DayAssignment.FixedRest,
            [WeekDay.Wednesday]: DayAssignment.RotatingRest,
          }),
          row('2', Unit.Administrativo, {
            [WeekDay.Saturday]: DayAssignment.FixedRest,
            [WeekDay.Sunday]: DayAssignment.FixedRest,
          }),
          row('3', Unit.Mooca, {
            [WeekDay.Sunday]: DayAssignment.Vacation,
            [WeekDay.Monday]: DayAssignment.Inss,
            [WeekDay.Tuesday]: DayAssignment.Inss,
            [WeekDay.Wednesday]: DayAssignment.Inss,
            [WeekDay.Thursday]: DayAssignment.Inss,
            [WeekDay.Friday]: DayAssignment.Inss,
            [WeekDay.Saturday]: DayAssignment.Inss,
          }),
        ]),
      ],
      new Map([['2', '08:00h as 17:24h']]),
    );
    const sheets = readXlsxSheets(bytes);

    expect(sheets.map((sheet) => sheet.name)).toEqual(['ADMINISTRATIVO', 'MOOCA', 'LOJA 485']);
    expect(sheets[0]?.rows[0]?.[0]).toBe('ESCALA DE TRABALHO 5x2 — ADMINISTRATIVO');
    expect(sheets[0]?.rows[1]?.[0]).toBe('Período de 09/11/2026 a 15/11/2026');
    expect(sheets[0]?.rows[4]).toEqual([
      '2',
      'Nome 2',
      '08:00h as 17:24h',
      'Trabalho',
      'Trabalho',
      'Trabalho',
      'Trabalho',
      'Trabalho',
      'Folga',
      'Folga',
      '2',
    ]);

    const imported = parseScheduleSheets(sheets);
    expect(imported.issues).toEqual([]);
    expect(imported.unitLocked).toBe(true);
    expect(imported.employees.map((employee) => employee.unit)).toEqual([
      Unit.Administrativo,
      Unit.Mooca,
      Unit.Loja485,
    ]);
    expect(imported.daysByRegistration['1']?.[WeekDay.Wednesday]).toBe(DayAssignment.RotatingRest);
    expect(imported.daysByRegistration['3']?.[WeekDay.Sunday]).toBe(DayAssignment.Vacation);
    expect(imported.daysByRegistration['3']?.[WeekDay.Monday]).toBe(DayAssignment.Inss);
  });

  it('empilha as semanas na mesma aba para editar o período inteiro', () => {
    const bytes = buildScheduleWorkbook([
      week('2026-11-09', [row('1', Unit.Mooca, { [WeekDay.Sunday]: DayAssignment.FixedRest })]),
      week('2026-11-16', [row('1', Unit.Mooca, { [WeekDay.Sunday]: DayAssignment.FixedRest })]),
    ]);
    const sheet = readXlsxSheets(bytes)[0];
    const periods = sheet?.rows.filter((line) => String(line[0] ?? '').startsWith('Período de'));

    expect(sheet?.name).toBe('MOOCA');
    expect(periods?.map((line) => line[0])).toEqual([
      'Período de 09/11/2026 a 15/11/2026',
      'Período de 16/11/2026 a 22/11/2026',
    ]);
  });
});
