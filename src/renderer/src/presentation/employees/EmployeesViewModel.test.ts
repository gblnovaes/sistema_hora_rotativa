import { describe, expect, it } from 'vitest';
import { EmployeesViewModel } from './EmployeesViewModel';
import { LocalStorageEmployeeDirectory, type StorageLike } from './LocalStorageEmployeeDirectory';
import { Unit } from '@domain/scheduling/Unit';

class MapStorage implements StorageLike {
  private readonly map = new Map<string, string>();
  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }
}

function viewModel(): EmployeesViewModel {
  return new EmployeesViewModel(new LocalStorageEmployeeDirectory(new MapStorage()));
}

describe('EmployeesViewModel', () => {
  it('carrega o cadastro ordenado por matrícula', async () => {
    const vm = viewModel();
    await vm.save({ registration: '1377', name: 'Agatha', unit: Unit.Mooca });
    await vm.save({ registration: '667', name: 'Eliana', unit: Unit.Mooca });
    await vm.load();

    expect(vm.store.getState().employees.map((e) => e.registration)).toEqual(['667', '1377']);
    expect(vm.store.getState().loading).toBe(false);
  });

  it('apara espaços ao salvar (normaliza pelo domínio)', async () => {
    const vm = viewModel();
    await vm.save({ registration: '  12 ', name: '  Ana  ', unit: Unit.Administrativo });

    expect(vm.store.getState().employees[0]).toEqual({
      registration: '12',
      name: 'Ana',
      unit: Unit.Administrativo,
      department: 'Vazio',
    });
  });

  it('rejeita um registro inválido e expõe o erro, sem persistir', async () => {
    const vm = viewModel();
    await vm.save({ registration: '1', name: '   ', unit: Unit.Mooca });

    expect(vm.store.getState().error).not.toBeNull();
    expect(vm.store.getState().employees).toEqual([]);
  });

  it('remove um colaborador', async () => {
    const vm = viewModel();
    await vm.save({ registration: '1', name: 'A', unit: Unit.Mooca });
    await vm.save({ registration: '2', name: 'B', unit: Unit.Mooca });
    await vm.remove('1');

    expect(vm.store.getState().employees.map((e) => e.registration)).toEqual(['2']);
  });

  it('guarda mais de uma unidade, com a principal na frente', async () => {
    const vm = viewModel();
    await vm.save({
      registration: '1',
      name: 'Ana',
      unit: Unit.Administrativo,
      units: [Unit.Mooca, Unit.Administrativo, Unit.Mooca],
    });

    expect(vm.store.getState().employees[0]).toEqual({
      registration: '1',
      name: 'Ana',
      unit: Unit.Administrativo,
      department: 'Vazio',
      units: [Unit.Administrativo, Unit.Mooca],
    });
    expect(vm.store.getState().error).toBeNull();
  });

  it('recusa quando nenhuma unidade é informada', async () => {
    const vm = viewModel();
    await vm.save({ registration: '1', name: 'Ana', unit: Unit.Mooca, units: [] });

    expect(vm.store.getState().error).toBe('Escolha ao menos uma unidade');
    expect(vm.store.getState().employees).toEqual([]);
  });

  it('grava o departamento informado e usa Vazio quando fica em branco', async () => {
    const vm = viewModel();
    await vm.save({ registration: '1', name: 'Ana', unit: Unit.Mooca, department: '  Loja  ' });
    expect(vm.store.getState().employees[0]?.department).toBe('Loja');

    await vm.save({ registration: '1', name: 'Ana', unit: Unit.Mooca, department: '   ' });
    expect(vm.store.getState().employees[0]?.department).toBe('Vazio');
  });

  it('mantém o horário informado ao salvar', async () => {
    const vm = viewModel();
    await vm.save({ registration: '1', name: 'A', unit: Unit.Mooca, shift: '08:00h as 14:00h' });

    expect(vm.store.getState().employees[0]?.shift).toBe('08:00h as 14:00h');
  });
});
