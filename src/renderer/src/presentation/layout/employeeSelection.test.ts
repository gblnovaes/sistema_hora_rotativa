import { afterEach, describe, expect, it } from 'vitest';
import { Unit } from '@domain/scheduling/Unit';
import { employeeSelection, selectEmployee, selectUnit } from './employeeSelection';

const eliana = {
  registration: '667',
  name: 'Eliana',
  unitId: Unit.Administrativo,
  unitName: 'Administrativo',
};

afterEach(() => {
  employeeSelection.setState({ employee: null, unitId: null, unitName: null });
});

describe('employeeSelection', () => {
  it('guarda a unidade sem apagar o colaborador', () => {
    selectEmployee(eliana);
    selectUnit(Unit.Mooca, 'Mooca');

    expect(employeeSelection.getState()).toEqual({
      employee: eliana,
      unitId: Unit.Mooca,
      unitName: 'Mooca',
    });
  });

  it('abrir todas as unidades limpa só o filtro de unidade', () => {
    selectEmployee(eliana);
    selectUnit(Unit.Administrativo, 'Administrativo');
    selectUnit(null, null);

    expect(employeeSelection.getState()).toEqual({
      employee: eliana,
      unitId: null,
      unitName: null,
    });
  });
});
