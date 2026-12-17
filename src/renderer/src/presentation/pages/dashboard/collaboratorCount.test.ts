import { describe, expect, it } from 'vitest';
import { Unit } from '@domain/scheduling/Unit';
import type { EmployeeRecord } from '@presentation/employees/employeeDirectory';
import { BUILTIN_UNITS, type UnitRecord } from '@presentation/units/unitCatalog';
import {
  collaboratorKpi,
  headcountByUnit,
  headcountInScope,
  summaryWithHeadcount,
  unitsKpi,
  weeklyRestKpi,
} from './collaboratorCount';

function person(registration: string, unit: string, units?: readonly string[]): EmployeeRecord {
  return { registration, name: registration, unit, ...(units === undefined ? {} : { units }) };
}

describe('headcountByUnit', () => {
  it('conta a pessoa em cada unidade do cadastro, na ordem das unidades', () => {
    const employees = [
      person('1', Unit.Mooca, [Unit.Mooca, Unit.Administrativo]),
      person('2', Unit.Administrativo),
      person('3', Unit.Mooca),
      person('4', Unit.Loja485),
    ];

    expect(headcountByUnit(employees, BUILTIN_UNITS)).toEqual([
      { id: Unit.Administrativo, label: 'Administrativo', count: 2 },
      { id: Unit.Mooca, label: 'Mooca', count: 2 },
      { id: Unit.Loja485, label: 'Loja 485', count: 1 },
    ]);
  });

  it('usa o nome gravado no cadastro e deixa unidade desconhecida no fim', () => {
    const catalog: readonly UnitRecord[] = [
      { id: Unit.Mooca, name: 'Unidade Mooca', locked: true },
    ];

    expect(headcountByUnit([person('1', Unit.Mooca), person('2', 'FILIAL')], catalog)).toEqual([
      { id: Unit.Mooca, label: 'Unidade Mooca', count: 1 },
      { id: 'FILIAL', label: 'FILIAL', count: 1 },
    ]);
  });

  it('não lista unidade sem colaborador', () => {
    expect(headcountByUnit([person('1', Unit.Mooca)], BUILTIN_UNITS)).toEqual([
      { id: Unit.Mooca, label: 'Mooca', count: 1 },
    ]);
  });
});

describe('collaboratorKpi', () => {
  it('mostra o total e o detalhe por unidade', () => {
    const employees = [
      person('1', Unit.Administrativo),
      person('2', Unit.Mooca),
      person('3', Unit.Mooca),
    ];

    expect(collaboratorKpi(employees, BUILTIN_UNITS)).toEqual({
      label: 'Colaboradores',
      value: '3',
      hint: 'Administrativo 1 · Mooca 2',
    });
  });

  it('soma as lojas, inclusive quem está em mais de uma', () => {
    const employees = [
      person('1', Unit.Mooca, [Unit.Mooca, Unit.Administrativo]),
      person('2', Unit.Mooca),
    ];

    expect(collaboratorKpi(employees, BUILTIN_UNITS)).toEqual({
      label: 'Colaboradores',
      value: '3',
      hint: 'Administrativo 1 · Mooca 2',
    });
  });

  it('avisa quando o cadastro está vazio', () => {
    expect(collaboratorKpi([], BUILTIN_UNITS)).toEqual({
      label: 'Colaboradores',
      value: '0',
      hint: 'Nenhum cadastrado',
    });
  });
});

describe('headcountInScope', () => {
  const rows = headcountByUnit(
    [person('1', Unit.Administrativo), person('2', Unit.Mooca), person('3', Unit.Mooca)],
    BUILTIN_UNITS,
  );

  it('lista todas as lojas quando nenhuma está escolhida', () => {
    expect(headcountInScope(rows, { unitId: null, unitLabel: null })).toEqual({
      total: 3,
      rows,
      focused: false,
    });
  });

  it('fica só com a loja escolhida', () => {
    expect(headcountInScope(rows, { unitId: Unit.Mooca, unitLabel: 'Mooca' })).toEqual({
      total: 2,
      rows: [{ id: Unit.Mooca, label: 'Mooca', count: 2 }],
      focused: true,
    });
  });

  it('mostra zero quando a loja escolhida não tem ninguém', () => {
    expect(headcountInScope(rows, { unitId: Unit.Loja485, unitLabel: 'Loja 485' })).toEqual({
      total: 0,
      rows: [{ id: Unit.Loja485, label: 'Loja 485', count: 0 }],
      focused: true,
    });
  });
});

describe('unitsKpi', () => {
  it('nomeia as unidades que têm gente', () => {
    const rows = headcountByUnit(
      [person('1', Unit.Administrativo), person('2', Unit.Mooca), person('3', Unit.Loja485)],
      BUILTIN_UNITS,
    );
    expect(unitsKpi(rows)).toEqual({
      label: 'Unidades',
      value: '3',
      hint: 'Administrativo, Mooca e Loja 485',
    });
  });

  it('fica em zero quando ninguém está cadastrado', () => {
    expect(unitsKpi([])).toEqual({
      label: 'Unidades',
      value: '0',
      hint: 'Nenhuma com colaborador',
    });
  });
});

describe('weeklyRestKpi', () => {
  it('conta duas folgas por colaborador', () => {
    expect(weeklyRestKpi(3)).toEqual({
      label: 'Folgas na semana',
      value: '6',
      hint: '2 por colaborador',
    });
  });
});

describe('summaryWithHeadcount', () => {
  const current =
    'São 39 colaboradores em 2 unidades. Há 11 folgas rotativas para distribuir nesta semana.';

  it('troca a quantidade e conserva o restante do resumo', () => {
    expect(summaryWithHeadcount(current, 3, 2)).toBe(
      'São 3 colaboradores em 2 unidades. Há 11 folgas rotativas para distribuir nesta semana.',
    );
  });

  it('concorda no singular', () => {
    expect(summaryWithHeadcount(current, 1, 1)).toBe(
      'Há 1 colaborador em 1 unidade. Há 11 folgas rotativas para distribuir nesta semana.',
    );
  });

  it('omite o restante quando não há colaboradores', () => {
    expect(summaryWithHeadcount(current, 0, 0)).toBe('Nenhum colaborador cadastrado.');
  });

  it('nomeia a loja escolhida', () => {
    expect(summaryWithHeadcount(current, 16, 1, 'Administrativo')).toBe(
      'São 16 colaboradores em Administrativo. Há 11 folgas rotativas para distribuir nesta semana.',
    );
  });
});
