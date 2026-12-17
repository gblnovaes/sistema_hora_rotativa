import { scheduledUnits } from '@domain/scheduling/Unit';
import {
  departmentOf,
  EMPTY_DEPARTMENT,
  type EmployeeRecord,
} from '@presentation/employees/employeeDirectory';
import type { ScheduleWeekView } from '@presentation/schedule/scheduleGateway';

/** `null` exporta todo mundo daquele eixo. */
export interface ExportScope {
  readonly unit: string | null;
  readonly department: string | null;
}

export const ALL_SCOPE: ExportScope = { unit: null, department: null };

/** Unidades que aparecem na escala, na ordem do cadastro. */
export function unitsInSchedule(weeks: readonly ScheduleWeekView[]): string[] {
  const present = new Set(weeks.flatMap((week) => week.rows.map((row) => row.unit)));
  const ordered: string[] = scheduledUnits().filter((unit) => present.has(unit));
  for (const week of weeks) {
    for (const row of week.rows) {
      if (!ordered.includes(row.unit)) {
        ordered.push(row.unit);
      }
    }
  }
  return ordered;
}

/** Departamentos dos colaboradores que estão na escala. Quem não tem fica em "Vazio". */
export function departmentsInSchedule(
  weeks: readonly ScheduleWeekView[],
  records: readonly EmployeeRecord[],
): string[] {
  const byRegistration = new Map(
    records.map((record) => [record.registration, departmentOf(record)] as const),
  );
  const found = new Set<string>();
  for (const week of weeks) {
    for (const row of week.rows) {
      found.add(byRegistration.get(row.registration) ?? EMPTY_DEPARTMENT);
    }
  }
  return [...found].sort((a, b) => a.localeCompare(b, 'pt-BR'));
}

/** Mantém só as linhas da unidade e do departamento pedidos. Semanas que esvaziam saem. */
export function filterSchedule(
  weeks: readonly ScheduleWeekView[],
  records: readonly EmployeeRecord[],
  scope: ExportScope,
): ScheduleWeekView[] {
  const byRegistration = new Map(
    records.map((record) => [record.registration, departmentOf(record)] as const),
  );
  return weeks.flatMap((week) => {
    const rows = week.rows.filter((row) => {
      if (scope.unit !== null && row.unit !== scope.unit) {
        return false;
      }
      if (scope.department !== null) {
        const department = byRegistration.get(row.registration) ?? EMPTY_DEPARTMENT;
        if (department !== scope.department) {
          return false;
        }
      }
      return true;
    });
    return rows.length === 0 ? [] : [{ ...week, rows }];
  });
}

function fileToken(value: string): string {
  const token = value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return token;
}

/** Nome do arquivo, com unidade e departamento quando o filtro não é "todos". */
export function exportFileName(
  firstDate: string,
  lastDate: string,
  extension: string,
  scope: ExportScope,
): string {
  const range = firstDate === lastDate ? firstDate : `${firstDate}_a_${lastDate}`;
  const extra = [scope.unit, scope.department].flatMap((value) => {
    if (value === null) {
      return [];
    }
    const token = fileToken(value);
    return token === '' ? [] : [token];
  });
  const suffix = extra.length === 0 ? '' : `-${extra.join('-')}`;
  return `escala-${range}${suffix}.${extension}`;
}
