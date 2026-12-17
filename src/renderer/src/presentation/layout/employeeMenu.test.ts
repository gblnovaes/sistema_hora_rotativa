import { describe, expect, it } from 'vitest';
import { Unit } from '@domain/scheduling/Unit';
import type { EmployeeRecord } from '@presentation/employees/employeeDirectory';
import { BUILTIN_UNITS } from '@presentation/units/unitCatalog';
import {
  employeeMenuOptions,
  filterEmployeeMenu,
  selectionAfterUnitChange,
  type EmployeeMenuOption,
} from './employeeMenu';

const agatha: EmployeeRecord = { registration: '1377', name: 'Agatha', unit: Unit.Mooca };
const eliana: EmployeeRecord = {
  registration: '667',
  name: 'Eliana',
  unit: Unit.Administrativo,
  units: [Unit.Administrativo, Unit.Mooca],
};
const joao: EmployeeRecord = { registration: '900', name: 'João Lima', unit: Unit.Loja485 };

function option(registration: string, unitId: string): EmployeeMenuOption {
  const found = employeeMenuOptions([agatha, eliana, joao], BUILTIN_UNITS).find(
    (item) => item.registration === registration && item.unitId === unitId,
  );
  if (found === undefined) {
    throw new Error('opção ausente no menu');
  }
  return found;
}

describe('employeeMenuOptions', () => {
  it('agrupa na ordem do cadastro e repete quem está em mais de uma unidade', () => {
    const options = employeeMenuOptions([joao, agatha, eliana], BUILTIN_UNITS);

    expect(options.map((item) => `${item.unitName}:${item.name}`)).toEqual([
      'Administrativo:Eliana',
      'Mooca:Agatha',
      'Mooca:Eliana',
      'Loja 485:João Lima',
    ]);
  });
});

describe('filterEmployeeMenu', () => {
  const options = employeeMenuOptions([agatha, eliana, joao], BUILTIN_UNITS);

  it('mostra só a unidade escolhida', () => {
    expect(filterEmployeeMenu(options, Unit.Mooca, '').map((item) => item.name)).toEqual([
      'Agatha',
      'Eliana',
    ]);
  });

  it('busca por nome, matrícula ou unidade, sem acento', () => {
    expect(filterEmployeeMenu(options, null, 'joao').map((item) => item.registration)).toEqual([
      '900',
    ]);
    expect(filterEmployeeMenu(options, null, '667').map((item) => item.unitId)).toEqual([
      Unit.Administrativo,
      Unit.Mooca,
    ]);
    expect(filterEmployeeMenu(options, null, 'loja 485').map((item) => item.name)).toEqual([
      'João Lima',
    ]);
  });
});

describe('selectionAfterUnitChange', () => {
  const options = employeeMenuOptions([agatha, eliana, joao], BUILTIN_UNITS);
  const elianaMooca = option('667', Unit.Mooca);

  it('mantém quem também pertence à nova unidade', () => {
    expect(
      selectionAfterUnitChange(option('667', Unit.Administrativo), Unit.Mooca, options),
    ).toEqual(elianaMooca);
  });

  it('solta quem não está na unidade e preserva a escolha quando o filtro abre', () => {
    expect(selectionAfterUnitChange(elianaMooca, Unit.Loja485, options)).toBeNull();
    expect(selectionAfterUnitChange(elianaMooca, null, options)).toEqual(elianaMooca);
  });
});
