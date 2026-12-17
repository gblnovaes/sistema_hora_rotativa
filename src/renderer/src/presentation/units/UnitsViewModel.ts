import { createStore, type StoreApi } from 'zustand/vanilla';
import type { DiagnosticsSink } from '@presentation/diagnostics/diagnosticsTypes';
import { unitsOf, type EmployeeDirectory } from '@presentation/employees/employeeDirectory';
import type { UnitCatalog, UnitRecord } from './unitCatalog';

export interface UnitsState {
  readonly units: readonly UnitRecord[];
  readonly error: string | null;
}

/**
 * ViewModel do cadastro de unidades (MVVM). Não conhece React nem `localStorage`.
 */
export class UnitsViewModel {
  readonly store: StoreApi<UnitsState>;

  constructor(
    private readonly catalog: UnitCatalog,
    private readonly employees: EmployeeDirectory,
    private readonly diagnostics?: DiagnosticsSink,
  ) {
    this.store = createStore<UnitsState>()(() => ({
      units: [],
      error: null,
    }));
  }

  async load(): Promise<void> {
    const units = await this.catalog.list();
    this.store.setState({ units, error: null });
  }

  async add(name: string): Promise<void> {
    try {
      await this.catalog.add(name);
    } catch (error) {
      this.fail(error);
      return;
    }
    this.diagnostics?.increment('units.added');
    this.diagnostics?.record({ level: 'info', message: 'unidade adicionada' });
    await this.load();
  }

  /** Vale para qualquer unidade, inclusive as que já vieram preenchidas. O id não muda. */
  async rename(id: string, name: string): Promise<void> {
    try {
      await this.catalog.rename(id, name);
    } catch (error) {
      this.fail(error);
      return;
    }
    this.diagnostics?.increment('units.renamed');
    this.diagnostics?.record({ level: 'info', message: 'unidade renomeada', context: { id } });
    await this.load();
  }

  async remove(id: string): Promise<void> {
    const current = this.store.getState().units.find((unit) => unit.id === id);
    if (current === undefined) {
      return;
    }
    const people = await this.employees.list();
    const used = people.some((employee) => unitsOf(employee).includes(id));
    if (used) {
      this.fail(
        new Error('Há colaboradores nesta unidade. Troque a unidade deles antes de remover.'),
      );
      return;
    }
    try {
      await this.catalog.remove(id);
    } catch (error) {
      this.fail(error);
      return;
    }
    this.diagnostics?.increment('units.removed');
    this.diagnostics?.record({ level: 'info', message: 'unidade removida', context: { id } });
    await this.load();
  }

  private fail(error: unknown): void {
    this.diagnostics?.record({ level: 'warn', message: 'unidade recusada' });
    this.store.setState({
      error: error instanceof Error ? error.message : String(error),
    });
  }
}
