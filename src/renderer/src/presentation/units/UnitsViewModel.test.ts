import { describe, expect, it } from 'vitest';
import { Unit } from '@domain/scheduling/Unit';
import type { EmployeeDirectory, EmployeeRecord } from '@presentation/employees/employeeDirectory';
import { UnitsViewModel } from './UnitsViewModel';
import { BUILTIN_UNITS, type UnitCatalog, type UnitRecord } from './unitCatalog';

class MemoryCatalog implements UnitCatalog {
  units: UnitRecord[] = [...BUILTIN_UNITS];
  list(): Promise<readonly UnitRecord[]> {
    return Promise.resolve(this.units);
  }
  add(name: string): Promise<void> {
    this.units = [...this.units, { id: name.toUpperCase(), name, locked: false }];
    return Promise.resolve();
  }
  rename(id: string, name: string): Promise<void> {
    this.units = this.units.map((unit) => (unit.id === id ? { ...unit, name } : unit));
    return Promise.resolve();
  }
  remove(id: string): Promise<void> {
    this.units = this.units.filter((unit) => unit.id !== id);
    return Promise.resolve();
  }
}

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

describe('UnitsViewModel', () => {
  it('carrega as unidades', async () => {
    const vm = new UnitsViewModel(new MemoryCatalog(), new MemoryDirectory([]));
    await vm.load();
    expect(vm.store.getState().units.map((unit) => unit.id)).toContain(Unit.Mooca);
  });

  it('adiciona uma unidade', async () => {
    const vm = new UnitsViewModel(new MemoryCatalog(), new MemoryDirectory([]));
    await vm.add('Centro');
    expect(vm.store.getState().units.map((unit) => unit.name)).toContain('Centro');
    expect(vm.store.getState().error).toBeNull();
  });

  it('recusa remover unidade com colaborador', async () => {
    const vm = new UnitsViewModel(
      new MemoryCatalog(),
      new MemoryDirectory([{ registration: '1', name: 'Ana', unit: Unit.Loja485 }]),
    );
    await vm.load();
    await vm.remove(Unit.Loja485);

    expect(vm.store.getState().error).toMatch(/colaboradores/);
    expect(vm.store.getState().units.map((unit) => unit.id)).toContain(Unit.Loja485);
  });

  it('remove unidade sem colaborador', async () => {
    const catalog = new MemoryCatalog();
    const vm = new UnitsViewModel(catalog, new MemoryDirectory([]));
    await vm.load();
    await vm.remove(Unit.Loja680);

    expect(vm.store.getState().error).toBeNull();
    expect(catalog.units.map((unit) => unit.id)).not.toContain(Unit.Loja680);
  });

  it('renomeia unidade que já veio preenchida', async () => {
    const vm = new UnitsViewModel(new MemoryCatalog(), new MemoryDirectory([]));
    await vm.load();
    await vm.rename(Unit.Mooca, 'Mooca Centro');

    expect(vm.store.getState().error).toBeNull();
    expect(vm.store.getState().units.find((unit) => unit.id === Unit.Mooca)?.name).toBe(
      'Mooca Centro',
    );
  });

  it('remove unidade que já veio preenchida quando não há colaborador nela', async () => {
    const catalog = new MemoryCatalog();
    const vm = new UnitsViewModel(catalog, new MemoryDirectory([]));
    await vm.load();
    await vm.remove(Unit.Administrativo);

    expect(vm.store.getState().error).toBeNull();
    expect(catalog.units.map((unit) => unit.id)).not.toContain(Unit.Administrativo);
  });
});
