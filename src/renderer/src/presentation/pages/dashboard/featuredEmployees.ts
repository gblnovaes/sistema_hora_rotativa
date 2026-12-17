import type { WeekDay } from '@domain/scheduling/WeekDay';
import {
  departmentOf,
  EMPTY_DEPARTMENT,
  type EmployeeRecord,
} from '@presentation/employees/employeeDirectory';
import { CSV_BOM, formatCsvRow } from '@presentation/spreadsheet/csv';
import type { UnitRecord } from '@presentation/units/unitCatalog';
import { labelOf, restChips, restSummary, restsOn } from '@presentation/units/unitSummary';

export const FEATURED_PAGE_SIZE = 10;

export interface FeaturedEmployeeRow {
  readonly registration: string;
  readonly name: string;
  readonly unitId: string;
  readonly unitLabel: string;
  readonly department: string;
  readonly departmentEmpty: boolean;
  readonly shift: string;
  readonly restSummary: string;
  readonly restChips: readonly string[];
}

export interface UnitFilterOption {
  readonly id: string;
  readonly label: string;
  readonly count: number;
}

export interface FeaturedQuery {
  readonly text: string;
  readonly unitId: string | null;
  readonly restDay: WeekDay | null;
  readonly sort: 'asc' | 'desc';
  readonly page: number;
  readonly pageSize?: number;
}

export interface FeaturedProjection {
  readonly pageRows: readonly FeaturedEmployeeRow[];
  readonly filtered: readonly FeaturedEmployeeRow[];
  readonly total: number;
  readonly page: number;
  readonly pageCount: number;
  readonly from: number;
  readonly to: number;
  readonly unitOptions: readonly UnitFilterOption[];
  readonly allCount: number;
  readonly matchingUnits: number;
}

function fold(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function toRow(record: EmployeeRecord, catalog: readonly UnitRecord[]): FeaturedEmployeeRow {
  const department = departmentOf(record);
  const shift = record.shift?.trim() ?? '';
  return {
    registration: record.registration,
    name: record.name,
    unitId: record.unit,
    unitLabel: labelOf(record.unit, catalog),
    department,
    departmentEmpty: department === EMPTY_DEPARTMENT,
    shift: shift.length === 0 ? '—' : shift,
    restSummary: restSummary(record.unit),
    restChips: restChips(record.unit),
  };
}

/** Lista filtrada, ordenada e paginada. As contagens de unidade ignoram o filtro de unidade. */
export function projectFeaturedEmployees(
  records: readonly EmployeeRecord[],
  catalog: readonly UnitRecord[],
  query: FeaturedQuery,
): FeaturedProjection {
  const pageSize = query.pageSize ?? FEATURED_PAGE_SIZE;
  const folded = fold(query.text.trim());
  const searched = records.filter((record) => {
    if (query.restDay !== null && !restsOn(record.unit, query.restDay)) {
      return false;
    }
    if (folded.length === 0) {
      return true;
    }
    return fold(record.name).includes(folded) || fold(record.registration).includes(folded);
  });

  const counts = new Map<string, number>();
  for (const record of searched) {
    counts.set(record.unit, (counts.get(record.unit) ?? 0) + 1);
  }
  const known = new Set(catalog.map((unit) => unit.id));
  const unitOptions: UnitFilterOption[] = catalog.map((unit) => ({
    id: unit.id,
    label: unit.name,
    count: counts.get(unit.id) ?? 0,
  }));
  for (const [id, count] of counts) {
    if (!known.has(id)) {
      unitOptions.push({ id, label: labelOf(id, catalog), count });
    }
  }

  const filteredRecords =
    query.unitId === null ? searched : searched.filter((record) => record.unit === query.unitId);
  const direction = query.sort === 'asc' ? 1 : -1;
  const filtered = [...filteredRecords]
    .sort((left, right) => {
      const byName = left.name.localeCompare(right.name, 'pt-BR');
      if (byName !== 0) {
        return byName * direction;
      }
      return left.registration.localeCompare(right.registration, 'pt-BR') * direction;
    })
    .map((record) => toRow(record, catalog));

  const total = filtered.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = total === 0 ? 0 : Math.min(Math.max(query.page, 0), pageCount - 1);
  const start = page * pageSize;
  const pageRows = filtered.slice(start, start + pageSize);
  const units = new Set(filtered.map((row) => row.unitId));

  return {
    pageRows,
    filtered,
    total,
    page,
    pageCount,
    from: total === 0 ? 0 : start + 1,
    to: total === 0 ? 0 : start + pageRows.length,
    unitOptions,
    allCount: searched.length,
    matchingUnits: units.size,
  };
}

/** CSV da lista já filtrada: UTF-8 com BOM e separador `;`, para o Excel em pt-BR. */
export function featuredEmployeesCsv(rows: readonly FeaturedEmployeeRow[]): string {
  const header = formatCsvRow(
    ['Nome', 'Matrícula', 'Unidade', 'Departamento', 'Horário', 'Folgas'],
    ';',
  );
  const lines = rows.map((row) =>
    formatCsvRow(
      [row.name, row.registration, row.unitLabel, row.department, row.shift, row.restSummary],
      ';',
    ),
  );
  return `${CSV_BOM}${[header, ...lines].join('\r\n')}\r\n`;
}
