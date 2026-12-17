import { describe, expect, it } from 'vitest';
import { DayAssignment } from '@domain/scheduling/DayAssignment';
import { Unit } from '@domain/scheduling/Unit';
import { WEEK_DAYS, WeekDay } from '@domain/scheduling/WeekDay';
import type { EmployeeDirectory, EmployeeRecord } from '@presentation/employees/employeeDirectory';
import {
  DEFAULT_COVERAGE_SETTINGS,
  type CoverageSettings,
  type CoverageSettingsStore,
} from '@presentation/rules/coverageSettings';
import type { GeneratedSchedule, ScheduleRow } from '@presentation/schedule/scheduleGateway';
import type { UnitCatalog, UnitRecord } from '@presentation/units/unitCatalog';
import { BUILTIN_UNITS } from '@presentation/units/unitCatalog';
import { dashboardMock } from './dashboardViewData';
import { DashboardViewModel } from './DashboardViewModel';

class MemoryDirectory implements EmployeeDirectory {
  constructor(private readonly records: readonly EmployeeRecord[]) {}
  list(): Promise<readonly EmployeeRecord[]> {
    return Promise.resolve(this.records);
  }
  save(): Promise<void> {
    return Promise.resolve();
  }
  remove(): Promise<void> {
    return Promise.resolve();
  }
}

class MemoryCatalog implements UnitCatalog {
  constructor(private readonly records: readonly UnitRecord[]) {}
  list(): Promise<readonly UnitRecord[]> {
    return Promise.resolve(this.records);
  }
  add(): Promise<void> {
    return Promise.resolve();
  }
  rename(): Promise<void> {
    return Promise.resolve();
  }
  remove(): Promise<void> {
    return Promise.resolve();
  }
}

describe('DashboardViewModel', () => {
  it('contabiliza os colaboradores do cadastro no card e no resumo', async () => {
    const employees: readonly EmployeeRecord[] = [
      { registration: '1', name: 'Ana', unit: Unit.Administrativo },
      { registration: '2', name: 'Bia', unit: Unit.Mooca },
      { registration: '3', name: 'Caio', unit: Unit.Mooca },
    ];
    const vm = new DashboardViewModel(
      new MemoryDirectory(employees),
      new MemoryCatalog(BUILTIN_UNITS),
    );
    await vm.initialize();

    const data = vm.store.getState().data;
    expect(data?.kpis[0]).toEqual({
      label: 'Colaboradores',
      value: '3',
      hint: 'Administrativo 1 · Mooca 2',
    });
    expect(data?.kpis[1]).toEqual({
      label: 'Unidades',
      value: '2',
      hint: 'Administrativo e Mooca',
    });
    expect(data?.kpis[2]).toEqual({
      label: 'Folgas na semana',
      value: '6',
      hint: '2 por colaborador',
    });
    expect(data?.summary.startsWith('São 3 colaboradores em 2 unidades.')).toBe(true);
    expect(data?.employees).toEqual([
      { registration: '1', name: 'Ana', unit: 'Administrativo', restDays: 'Sáb + Dom fixas' },
      { registration: '2', name: 'Bia', unit: 'Mooca', restDays: 'Dom + 1 rotativa' },
      { registration: '3', name: 'Caio', unit: 'Mooca', restDays: 'Dom + 1 rotativa' },
    ]);
    expect(data?.coverageRings[0]).toEqual({ label: 'Segunda', percent: 96 });
    expect(vm.store.getState().loading).toBe(false);
  });

  it('mostra só a quantidade da loja escolhida e volta ao total', async () => {
    const employees: readonly EmployeeRecord[] = [
      { registration: '1', name: 'Ana', unit: Unit.Administrativo },
      { registration: '2', name: 'Bia', unit: Unit.Mooca },
      { registration: '3', name: 'Caio', unit: Unit.Mooca },
    ];
    const vm = new DashboardViewModel(
      new MemoryDirectory(employees),
      new MemoryCatalog(BUILTIN_UNITS),
    );
    await vm.initialize();
    vm.setUnit(Unit.Administrativo, 'Administrativo');

    expect(vm.store.getState().data?.employees).toEqual([
      { registration: '1', name: 'Ana', unit: 'Administrativo', restDays: 'Sáb + Dom fixas' },
    ]);
    expect(vm.store.getState().data?.kpis.slice(0, 3)).toEqual([
      { label: 'Colaboradores', value: '1', hint: 'Administrativo' },
      { label: 'Unidades', value: '1', hint: 'Administrativo' },
      { label: 'Folgas na semana', value: '2', hint: '2 por colaborador' },
    ]);
    expect(
      vm.store.getState().data?.summary.startsWith('Há 1 colaborador em Administrativo.'),
    ).toBe(true);

    vm.setUnit(null, null);
    expect(vm.store.getState().data?.kpis[0]).toEqual({
      label: 'Colaboradores',
      value: '3',
      hint: 'Administrativo 1 · Mooca 2',
    });
  });

  it('atualiza os anéis com o piso e a escala da semana, e de novo ao trocar a unidade', async () => {
    const rows = [
      weekRow('1', Unit.Administrativo, [WeekDay.Saturday, WeekDay.Sunday]),
      weekRow('2', Unit.Mooca, [WeekDay.Monday, WeekDay.Sunday]),
    ];
    const vm = new DashboardViewModel(
      new MemoryDirectory([]),
      new MemoryCatalog(BUILTIN_UNITS),
      () => dashboardMock,
      new MemoryCoverage(DEFAULT_COVERAGE_SETTINGS),
      new MemorySchedule(rows),
      () => new Date(2026, 10, 18),
    );
    await vm.initialize();

    expect(vm.store.getState().data?.employees).toEqual([]);
    expect(vm.store.getState().data?.coverageRings.map((ring) => ring.percent)).toEqual([
      50, 100, 100, 100, 100, 100,
    ]);
    expect(vm.store.getState().data?.coverageByDay.find((bar) => bar.highlight)?.day).toBe('Qua');
    expect(vm.store.getState().data?.kpis[3]).toEqual({
      label: 'Cobertura mínima',
      value: 'Abaixo',
      hint: 'Seg 1 de 2',
    });

    vm.setUnit(Unit.Mooca, 'Mooca');
    expect(vm.store.getState().data?.coverageRings[0]).toEqual({ label: 'Segunda', percent: 0 });
    expect(vm.store.getState().data?.kpis[3]).toEqual({
      label: 'Cobertura mínima',
      value: 'Abaixo',
      hint: 'Seg 0 de 1',
    });
  });

  it('pede para gerar a semana quando a escala não abre', async () => {
    const vm = new DashboardViewModel(
      new MemoryDirectory([]),
      new MemoryCatalog(BUILTIN_UNITS),
      () => dashboardMock,
      new MemoryCoverage(DEFAULT_COVERAGE_SETTINGS),
      new BrokenSchedule(),
    );
    await vm.initialize();

    expect(vm.store.getState().data?.coverageRings.every((ring) => ring.percent === 0)).toBe(true);
    expect(vm.store.getState().data?.kpis[3]).toEqual({
      label: 'Cobertura mínima',
      value: '—',
      hint: 'Gere a escala desta semana',
    });
  });
});

function weekRow(registration: string, unit: Unit, rests: readonly WeekDay[]): ScheduleRow {
  return {
    registration,
    name: registration,
    unit,
    days: WEEK_DAYS.map((day) => ({
      day,
      assignment: rests.includes(day) ? DayAssignment.FixedRest : DayAssignment.Work,
    })),
  };
}

class MemoryCoverage implements CoverageSettingsStore {
  constructor(private readonly settings: CoverageSettings) {}
  load(): Promise<CoverageSettings> {
    return Promise.resolve(this.settings);
  }
  save(): Promise<void> {
    return Promise.resolve();
  }
}

class MemorySchedule {
  constructor(private readonly rows: readonly ScheduleRow[]) {}
  load(): Promise<GeneratedSchedule> {
    return Promise.resolve({
      weeks: [{ index: 0, startDate: '2026-11-16', rows: this.rows, violations: [] }],
      savedAt: '2026-11-18T00:00:00.000Z',
      outdated: false,
    });
  }
}

class BrokenSchedule {
  load(): Promise<GeneratedSchedule> {
    return Promise.reject(new Error('piso impossível'));
  }
}
