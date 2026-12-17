import { REST_DAYS_PER_WEEK } from '@domain/scheduling/Unit';
import { unitsOf, type EmployeeRecord } from '@presentation/employees/employeeDirectory';
import { unitName } from '@presentation/schedule/scheduleLabels';
import type { UnitRecord } from '@presentation/units/unitCatalog';
import type { KpiTile } from './dashboardViewData';

export interface UnitHeadcount {
  readonly id: string;
  readonly label: string;
  readonly count: number;
}

/**
 * Quantidade de pessoas por unidade.
 * O colaborador entra em cada unidade do cadastro (`unitsOf`), não só na que
 * define a folga.
 */
export function headcountByUnit(
  employees: readonly EmployeeRecord[],
  units: readonly UnitRecord[],
): readonly UnitHeadcount[] {
  const totals = new Map<string, number>();
  for (const employee of employees) {
    const memberships = unitsOf(employee);
    const ids = memberships.length === 0 ? [''] : memberships;
    for (const id of ids) {
      totals.set(id, (totals.get(id) ?? 0) + 1);
    }
  }

  const listed = new Set<string>();
  const rows: UnitHeadcount[] = [];
  for (const unit of units) {
    const count = totals.get(unit.id) ?? 0;
    if (count === 0) {
      continue;
    }
    listed.add(unit.id);
    rows.push({ id: unit.id, label: unit.name, count });
  }

  const rest = [...totals.keys()]
    .filter((id) => !listed.has(id))
    .sort((left, right) => labelOf(left, units).localeCompare(labelOf(right, units), 'pt-BR'));
  for (const id of rest) {
    rows.push({ id, label: labelOf(id, units), count: totals.get(id) ?? 0 });
  }
  return rows;
}

export interface UnitScope {
  /** `null` é "Todas as unidades" no menu do topo. */
  readonly unitId: string | null;
  readonly unitLabel: string | null;
}

/** Recorte do menu: uma loja, ou todas. O total de todas é a soma das lojas. */
export function headcountInScope(
  rows: readonly UnitHeadcount[],
  scope: UnitScope,
): { readonly total: number; readonly rows: readonly UnitHeadcount[]; readonly focused: boolean } {
  if (scope.unitId === null) {
    return {
      total: rows.reduce((sum, row) => sum + row.count, 0),
      rows,
      focused: false,
    };
  }
  const found = rows.find((row) => row.id === scope.unitId);
  const label = found?.label ?? blankTo(scope.unitLabel, unitName(scope.unitId));
  const row: UnitHeadcount = found ?? { id: scope.unitId, label, count: 0 };
  return { total: row.count, rows: [row], focused: true };
}

export function collaboratorKpi(
  employees: readonly EmployeeRecord[],
  units: readonly UnitRecord[],
): KpiTile {
  const rows = headcountByUnit(employees, units);
  return collaboratorTile(
    rows.reduce((sum, row) => sum + row.count, 0),
    rows,
  );
}

export function collaboratorTile(
  total: number,
  rows: readonly UnitHeadcount[],
  focused = false,
): KpiTile {
  const hint = focused
    ? (rows[0]?.label ?? 'Unidade')
    : rows.length === 0
      ? 'Nenhum cadastrado'
      : rows.map((row) => `${row.label} ${row.count}`).join(' · ');
  return { label: 'Colaboradores', value: String(total), hint };
}

/** Unidades que têm ao menos um colaborador, na mesma ordem do card de pessoas. */
export function unitsKpi(rows: readonly UnitHeadcount[], focused = false): KpiTile {
  if (focused) {
    return { label: 'Unidades', value: '1', hint: rows[0]?.label ?? 'Unidade' };
  }
  if (rows.length === 0) {
    return { label: 'Unidades', value: '0', hint: 'Nenhuma com colaborador' };
  }
  return {
    label: 'Unidades',
    value: String(rows.length),
    hint: joinNames(rows.map((row) => row.label)),
  };
}

/** Duas folgas por pessoa (R1), então o total da semana acompanha o cadastro. */
export function weeklyRestKpi(total: number): KpiTile {
  return {
    label: 'Folgas na semana',
    value: String(total * REST_DAYS_PER_WEEK),
    hint: `${REST_DAYS_PER_WEEK} por colaborador`,
  };
}

/**
 * Troca a frase de quantidade e mantém o restante do resumo. Sem gente, o restante some.
 * `place` é o nome da loja escolhida; sem ele, a frase fala do conjunto.
 */
export function summaryWithHeadcount(
  current: string,
  total: number,
  unitCount: number,
  place: string | null = null,
): string {
  const breakAt = current.indexOf('. ');
  const trailing = breakAt === -1 ? '' : current.slice(breakAt + 2);
  const head = headcountSentence(total, unitCount, place);
  if (total === 0 || trailing.length === 0) {
    return head;
  }
  return `${head} ${trailing}`;
}

function headcountSentence(total: number, unitCount: number, place: string | null): string {
  if (total === 0) {
    return place === null ? 'Nenhum colaborador cadastrado.' : `Nenhum colaborador em ${place}.`;
  }
  const people = total === 1 ? 'Há 1 colaborador' : `São ${total} colaboradores`;
  const where = place ?? (unitCount === 1 ? '1 unidade' : `${unitCount} unidades`);
  return `${people} em ${where}.`;
}

function blankTo(value: string | null, fallback: string): string {
  const trimmed = value?.trim() ?? '';
  return trimmed.length === 0 ? fallback : trimmed;
}

function joinNames(names: readonly string[]): string {
  if (names.length <= 1) {
    return names[0] ?? '';
  }
  const last = names[names.length - 1] ?? '';
  return `${names.slice(0, -1).join(', ')} e ${last}`;
}

function labelOf(id: string, units: readonly UnitRecord[]): string {
  if (id.trim().length === 0) {
    return 'Sem unidade';
  }
  return units.find((unit) => unit.id === id)?.name ?? unitName(id);
}
