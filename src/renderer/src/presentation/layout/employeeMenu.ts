import { unitsOf, type EmployeeRecord } from '@presentation/employees/employeeDirectory';
import { unitName } from '@presentation/schedule/scheduleLabels';
import type { UnitRecord } from '@presentation/units/unitCatalog';

/** Uma linha do menu: a mesma pessoa pode aparecer em mais de uma unidade. */
export interface EmployeeMenuOption {
  readonly registration: string;
  readonly name: string;
  readonly unitId: string;
  readonly unitName: string;
}

function labelOf(id: string, catalog: readonly UnitRecord[]): string {
  return catalog.find((unit) => unit.id === id)?.name ?? unitName(id);
}

function fold(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/**
 * Colaboradores na ordem do cadastro de unidades, um item por unidade de cada pessoa.
 * Quem está numa unidade fora do cadastro vai para o fim.
 */
export function employeeMenuOptions(
  employees: readonly EmployeeRecord[],
  units: readonly UnitRecord[],
): readonly EmployeeMenuOption[] {
  const order = new Map(units.map((unit, index) => [unit.id, index]));
  const options: EmployeeMenuOption[] = [];
  for (const employee of employees) {
    for (const unitId of unitsOf(employee)) {
      options.push({
        registration: employee.registration,
        name: employee.name,
        unitId,
        unitName: labelOf(unitId, units),
      });
    }
  }
  return options.sort((left, right) => {
    const byUnit =
      (order.get(left.unitId) ?? Number.MAX_SAFE_INTEGER) -
      (order.get(right.unitId) ?? Number.MAX_SAFE_INTEGER);
    if (byUnit !== 0) {
      return byUnit;
    }
    const byName = left.name.localeCompare(right.name, 'pt-BR');
    if (byName !== 0) {
      return byName;
    }
    return left.registration.localeCompare(right.registration, 'pt-BR');
  });
}

/** Restringe o menu à unidade escolhida e ao texto digitado (nome, matrícula ou unidade). */
export function filterEmployeeMenu(
  options: readonly EmployeeMenuOption[],
  unitId: string | null,
  query: string,
): EmployeeMenuOption[] {
  const folded = fold(query.trim());
  return options.filter((option) => {
    if (unitId !== null && option.unitId !== unitId) {
      return false;
    }
    if (folded.length === 0) {
      return true;
    }
    return (
      fold(option.name).includes(folded) ||
      fold(option.registration).includes(folded) ||
      fold(option.unitName).includes(folded)
    );
  });
}

/**
 * Trocar a unidade do menu mantém o colaborador quando ele também está nela.
 * Sem filtro de unidade, a escolha continua valendo.
 */
export function selectionAfterUnitChange(
  selection: EmployeeMenuOption | null,
  unitId: string | null,
  options: readonly EmployeeMenuOption[],
): EmployeeMenuOption | null {
  if (selection === null || unitId === null) {
    return selection;
  }
  return (
    options.find(
      (option) => option.registration === selection.registration && option.unitId === unitId,
    ) ?? null
  );
}
