import { createStore, type StoreApi } from 'zustand/vanilla';
import { Employee } from '@domain/scheduling/Employee';
import { isKnownUnit } from '@domain/scheduling/Unit';
import type { DiagnosticsSink } from '@presentation/diagnostics/diagnosticsTypes';
import { isUnitId } from '@presentation/units/unitCatalog';
import {
  departmentOf,
  unitsOf,
  type EmployeeDirectory,
  type EmployeeRecord,
} from './employeeDirectory';

export interface EmployeesState {
  readonly employees: readonly EmployeeRecord[];
  readonly loading: boolean;
  readonly error: string | null;
}

/**
 * ViewModel do cadastro de colaboradores (MVVM). Comanda o cadastro através da
 * porta `EmployeeDirectory` e expõe o estado num store Zustand. Não conhece
 * React nem `localStorage`.
 */
export class EmployeesViewModel {
  readonly store: StoreApi<EmployeesState>;

  constructor(
    private readonly directory: EmployeeDirectory,
    private readonly diagnostics?: DiagnosticsSink,
  ) {
    this.store = createStore<EmployeesState>()(() => ({
      employees: [],
      loading: false,
      error: null,
    }));
  }

  async load(): Promise<void> {
    this.store.setState({ loading: true, error: null });
    const employees = await this.directory.list();
    this.store.setState({ employees: this.sorted(employees), loading: false });
  }

  async save(record: EmployeeRecord): Promise<void> {
    let normalized: EmployeeRecord;
    try {
      normalized = this.normalize(record);
    } catch (error) {
      this.diagnostics?.record({ level: 'warn', message: 'cadastro recusado' });
      this.store.setState({ error: error instanceof Error ? error.message : String(error) });
      return;
    }
    await this.directory.save(normalized);
    this.diagnostics?.increment('employees.saved');
    this.diagnostics?.record({
      level: 'info',
      message: 'colaborador salvo',
      context: { registration: normalized.registration },
    });
    await this.load();
  }

  async remove(registration: string): Promise<void> {
    await this.directory.remove(registration);
    this.diagnostics?.increment('employees.removed');
    this.diagnostics?.record({
      level: 'info',
      message: 'colaborador removido',
      context: { registration },
    });
    await this.load();
  }

  private normalize(record: EmployeeRecord): EmployeeRecord {
    const units = this.unitsFrom(record);
    const primary = units[0];
    if (primary === undefined) {
      throw new Error('Escolha ao menos uma unidade');
    }
    const checked = isKnownUnit(primary)
      ? Employee.create({ registration: record.registration, name: record.name, unit: primary })
      : this.identity(record);
    const normalized = {
      registration: checked.registration,
      name: checked.name,
      unit: primary,
      department: departmentOf(record),
      ...(units.length > 1 ? { units } : {}),
    };
    return record.shift === undefined ? normalized : { ...normalized, shift: record.shift };
  }

  /** O domínio só conhece as unidades com id fixo. As demais passam pela mesma checagem de nome. */
  private identity(record: EmployeeRecord): { registration: string; name: string } {
    const registration = record.registration.trim();
    const name = record.name.trim();
    if (registration.length === 0) {
      throw new Error('Matrícula do colaborador é obrigatória');
    }
    if (name.length === 0) {
      throw new Error('Nome do colaborador é obrigatório');
    }
    return { registration, name };
  }

  /** Principal na frente. Lista vazia ou id inválido recusa o cadastro. */
  private unitsFrom(record: EmployeeRecord): readonly string[] {
    const ordered: string[] = [];
    for (const unit of unitsOf(record)) {
      if (!isUnitId(unit)) {
        throw new Error('Unidade desconhecida');
      }
      if (!ordered.includes(unit)) {
        ordered.push(unit);
      }
    }
    if (ordered.length === 0) {
      throw new Error('Escolha ao menos uma unidade');
    }
    return ordered;
  }

  private sorted(employees: readonly EmployeeRecord[]): readonly EmployeeRecord[] {
    return [...employees].sort((a, b) =>
      a.registration.localeCompare(b.registration, undefined, { numeric: true }),
    );
  }
}
