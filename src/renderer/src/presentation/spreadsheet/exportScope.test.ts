import { describe, expect, it } from 'vitest';
import { Unit } from '@domain/scheduling/Unit';
import { DayAssignment } from '@domain/scheduling/DayAssignment';
import { WEEK_DAYS, WeekDay } from '@domain/scheduling/WeekDay';
import type { EmployeeRecord } from '@presentation/employees/employeeDirectory';
import type { ScheduleWeekView } from '@presentation/schedule/scheduleGateway';
import {
  departmentsInSchedule,
  exportFileName,
  filterSchedule,
  unitsInSchedule,
} from './exportScope';

function week(startDate: string, rows: ScheduleWeekView['rows']): ScheduleWeekView {
  return { index: 0, startDate, violations: [], rows };
}

const rows: ScheduleWeekView['rows'] = [
  {
    registration: '1',
    name: 'Ana',
    unit: Unit.Loja485,
    days: WEEK_DAYS.map((day) => ({
      day,
      assignment: day === WeekDay.Sunday ? DayAssignment.FixedRest : DayAssignment.Work,
    })),
  },
  {
    registration: '2',
    name: 'Bia',
    unit: Unit.Administrativo,
    days: WEEK_DAYS.map((day) => ({ day, assignment: DayAssignment.Work })),
  },
];

const records: readonly EmployeeRecord[] = [
  { registration: '1', name: 'Ana', unit: Unit.Loja485, department: 'Vendas' },
  { registration: '2', name: 'Bia', unit: Unit.Administrativo },
];

describe('filterSchedule', () => {
  const weeks = [week('2026-11-09', rows)];

  it('lista unidade e departamento presentes na escala', () => {
    expect(unitsInSchedule(weeks)).toEqual([Unit.Administrativo, Unit.Loja485]);
    expect(departmentsInSchedule(weeks, records)).toEqual(['Vazio', 'Vendas']);
  });

  it('filtra por unidade e por departamento ao mesmo tempo', () => {
    const filtered = filterSchedule(weeks, records, { unit: Unit.Loja485, department: 'Vendas' });
    expect(filtered[0]?.rows.map((row) => row.registration)).toEqual(['1']);
  });

  it('remove a semana quando ninguém passa no filtro', () => {
    expect(filterSchedule(weeks, records, { unit: Unit.Mooca, department: null })).toEqual([]);
  });

  it('põe unidade e departamento no nome do arquivo', () => {
    expect(
      exportFileName('2026-11-09', '2026-11-09', 'xlsx', {
        unit: Unit.Loja485,
        department: 'Expedição',
      }),
    ).toBe('escala-2026-11-09-loja-485-expedicao.xlsx');
    expect(
      exportFileName('2026-11-09', '2026-12-07', 'csv', { unit: null, department: null }),
    ).toBe('escala-2026-11-09_a_2026-12-07.csv');
  });
});
