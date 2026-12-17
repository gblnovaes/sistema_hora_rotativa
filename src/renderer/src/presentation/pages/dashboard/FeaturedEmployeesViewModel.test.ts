import { describe, expect, it } from 'vitest';
import { Unit } from '@domain/scheduling/Unit';
import { WeekDay } from '@domain/scheduling/WeekDay';
import type { EmployeeDirectory, EmployeeRecord } from '@presentation/employees/employeeDirectory';
import { CSV_BOM } from '@presentation/spreadsheet/csv';
import type { FileContent, FileSaver } from '@presentation/spreadsheet/fileSaver';
import { BUILTIN_UNITS, type UnitCatalog, type UnitRecord } from '@presentation/units/unitCatalog';
import { FeaturedEmployeesViewModel } from './FeaturedEmployeesViewModel';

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

class MemorySaver implements FileSaver {
  fileName = '';
  content = '';
  mimeType = '';
  save(fileName: string, content: FileContent, mimeType: string): void {
    this.fileName = fileName;
    this.content = typeof content === 'string' ? content : '';
    this.mimeType = mimeType;
  }
}

const PEOPLE: readonly EmployeeRecord[] = [
  {
    registration: '10',
    name: 'José Almeida',
    unit: Unit.Administrativo,
    department: 'Pessoal',
    shift: '08:00h as 17:24h',
  },
  { registration: '20', name: 'Bia Nunes', unit: Unit.Mooca, department: '   ' },
  { registration: '30', name: 'Caio Dias', unit: Unit.Mooca },
];

function viewModel(
  records: readonly EmployeeRecord[] = PEOPLE,
  catalog: readonly UnitRecord[] = BUILTIN_UNITS,
  saver = new MemorySaver(),
): { readonly vm: FeaturedEmployeesViewModel; readonly saver: MemorySaver } {
  return {
    vm: new FeaturedEmployeesViewModel(
      new MemoryDirectory(records),
      new MemoryCatalog(catalog),
      saver,
    ),
    saver,
  };
}

describe('FeaturedEmployeesViewModel', () => {
  it('filtra por unidade e por dia de folga fixa da unidade', async () => {
    const { vm } = viewModel();
    await vm.load();

    vm.setUnit(Unit.Mooca);
    expect(vm.store.getState().pageRows.map((row) => row.name)).toEqual(['Bia Nunes', 'Caio Dias']);

    vm.setUnit(null);
    vm.setRestDay(WeekDay.Saturday);
    expect(vm.store.getState().pageRows.map((row) => row.name)).toEqual(['José Almeida']);

    vm.setRestDay(WeekDay.Sunday);
    expect(vm.store.getState().total).toBe(3);

    vm.setRestDay(WeekDay.Monday);
    expect(vm.store.getState().total).toBe(0);
  });

  it('busca nome ou matrícula sem acento e sem diferenciar caixa', async () => {
    const { vm } = viewModel();
    await vm.load();

    vm.setText('jose');
    expect(vm.store.getState().pageRows.map((row) => row.registration)).toEqual(['10']);

    vm.setText(' 20 ');
    expect(vm.store.getState().pageRows.map((row) => row.name)).toEqual(['Bia Nunes']);
  });

  it('ordena por nome e pagina de 10 em 10, inclusive fora do intervalo', async () => {
    const records = Array.from({ length: 25 }, (_, index) => ({
      registration: String(index + 1).padStart(2, '0'),
      name: `Pessoa ${String(index + 1).padStart(2, '0')}`,
      unit: Unit.Mooca,
    }));
    const { vm } = viewModel(records);
    await vm.load();

    expect(vm.store.getState().pageRows).toHaveLength(10);
    expect(vm.store.getState().pageRows[0]?.name).toBe('Pessoa 01');
    expect(vm.store.getState().from).toBe(1);
    expect(vm.store.getState().to).toBe(10);
    expect(vm.store.getState().total).toBe(25);

    vm.setSort('desc');
    expect(vm.store.getState().pageRows[0]?.name).toBe('Pessoa 25');
    expect(vm.store.getState().page).toBe(0);

    vm.setPage(2);
    expect(vm.store.getState().page).toBe(2);
    expect(vm.store.getState().pageRows.map((row) => row.name)).toEqual([
      'Pessoa 05',
      'Pessoa 04',
      'Pessoa 03',
      'Pessoa 02',
      'Pessoa 01',
    ]);
    expect(vm.store.getState().from).toBe(21);
    expect(vm.store.getState().to).toBe(25);

    vm.setPage(9);
    expect(vm.store.getState().page).toBe(2);
    vm.setPage(-4);
    expect(vm.store.getState().page).toBe(0);
    expect(vm.store.getState().pageRows[0]?.name).toBe('Pessoa 25');
  });

  it('conta cada unidade sem aplicar o filtro de unidade', async () => {
    const { vm } = viewModel();
    await vm.load();
    vm.setText('nunes');

    const state = vm.store.getState();
    expect(state.allCount).toBe(1);
    expect(state.unitOptions).toEqual([
      { id: Unit.Administrativo, label: 'Administrativo', count: 0 },
      { id: Unit.Mooca, label: 'Mooca', count: 1 },
      { id: Unit.Loja485, label: 'Loja 485', count: 0 },
      { id: Unit.Loja680, label: 'Loja 680', count: 0 },
    ]);

    vm.setText('');
    vm.setUnit(Unit.Administrativo);
    expect(vm.store.getState().allCount).toBe(3);
    expect(vm.store.getState().total).toBe(1);
    expect(vm.store.getState().matchingUnits).toBe(1);
  });

  it('monta a linha com unidade, departamento vazio, horário e folgas da unidade', async () => {
    const { vm } = viewModel();
    await vm.load();

    expect(vm.store.getState().pageRows[0]).toMatchObject({
      name: 'Bia Nunes',
      unitLabel: 'Mooca',
      department: 'Vazio',
      departmentEmpty: true,
      shift: '—',
      restSummary: 'Dom + 1 rotativa',
      restChips: ['Dom', '1 rotativa'],
    });
    expect(vm.store.getState().pageRows[2]).toMatchObject({
      name: 'José Almeida',
      unitLabel: 'Administrativo',
      department: 'Pessoal',
      departmentEmpty: false,
      shift: '08:00h as 17:24h',
      restSummary: 'Sáb + Dom fixas',
      restChips: ['Sáb', 'Dom'],
    });
  });

  it('exporta a lista filtrada em CSV com BOM e ponto e vírgula', async () => {
    const saver = new MemorySaver();
    const { vm } = viewModel(PEOPLE, BUILTIN_UNITS, saver);
    await vm.load();
    vm.setUnit(Unit.Administrativo);
    vm.exportCsv();

    expect(saver.fileName).toBe('colaboradores-em-destaque.csv');
    expect(saver.mimeType).toBe('text/csv');
    expect(saver.content.startsWith(CSV_BOM)).toBe(true);
    expect(saver.content.includes('Nome;Matrícula;Unidade;Departamento;Horário;Folgas')).toBe(true);
    expect(saver.content).toContain(
      'José Almeida;10;Administrativo;Pessoal;08:00h as 17:24h;Sáb + Dom fixas',
    );
    expect(saver.content).not.toContain('Bia Nunes');
  });

  it('expõe o erro quando o cadastro não abre', async () => {
    const directory: EmployeeDirectory = {
      list: () => Promise.reject(new Error('cadastro indisponível')),
      save: () => Promise.resolve(),
      remove: () => Promise.resolve(),
    };
    const vm = new FeaturedEmployeesViewModel(
      directory,
      new MemoryCatalog(BUILTIN_UNITS),
      new MemorySaver(),
    );
    await vm.load();

    expect(vm.store.getState().loading).toBe(false);
    expect(vm.store.getState().error).toBe('cadastro indisponível');
  });
});
