import { isUnitId } from '@presentation/units/unitCatalog';
import type { EmployeeDirectory, EmployeeRecord } from './employeeDirectory';

/** Subconjunto de `Storage` que o adaptador usa (facilita os testes). */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const DEFAULT_KEY = 'hora-rotativa.employees';

function toRecord(value: unknown): EmployeeRecord | null {
  if (typeof value !== 'object' || value === null) {
    return null;
  }
  const raw = value as Record<string, unknown>;
  if (
    typeof raw['registration'] !== 'string' ||
    typeof raw['name'] !== 'string' ||
    typeof raw['unit'] !== 'string' ||
    !isUnitId(raw['unit'])
  ) {
    return null;
  }
  const record = {
    registration: raw['registration'],
    name: raw['name'],
    unit: raw['unit'],
  };
  const withUnits = attachUnits(record, raw['units']);
  if (withUnits === null) {
    return null;
  }
  const withDepartment = attachDepartment(withUnits, raw['department']);
  return typeof raw['shift'] === 'string'
    ? { ...withDepartment, shift: raw['shift'] }
    : withDepartment;
}

/** Ausente ou em branco não grava departamento; a tela mostra "Vazio". */
function attachDepartment(record: EmployeeRecord, value: unknown): EmployeeRecord {
  if (typeof value !== 'string') {
    return record;
  }
  const department = value.trim();
  return department.length === 0 ? record : { ...record, department };
}

/** `null` quando a lista existe e está inválida. Ausente ou com um só item não grava `units`. */
function attachUnits(
  record: EmployeeRecord,
  value: unknown,
): Pick<EmployeeRecord, 'registration' | 'name' | 'unit' | 'units'> | null {
  if (value === undefined) {
    return record;
  }
  if (!Array.isArray(value)) {
    return null;
  }
  const units: string[] = [];
  for (const item of value) {
    if (typeof item !== 'string' || !isUnitId(item)) {
      return null;
    }
    if (!units.includes(item)) {
      units.push(item);
    }
  }
  if (units.length === 0 || !units.includes(record.unit)) {
    return null;
  }
  return units.length > 1 ? { ...record, units } : record;
}

/** Cadastro de colaboradores persistido em `localStorage` (ou outro `Storage`). */
export class LocalStorageEmployeeDirectory implements EmployeeDirectory {
  constructor(
    private readonly storage: StorageLike,
    private readonly key: string = DEFAULT_KEY,
  ) {}

  list(): Promise<readonly EmployeeRecord[]> {
    return Promise.resolve(this.read());
  }

  save(record: EmployeeRecord): Promise<void> {
    const all = this.read();
    const previous = all.find((item) => item.registration === record.registration);
    const others = all.filter((item) => item.registration !== record.registration);
    // Importar a planilha não manda departamento nem horário: os dois ficam.
    const department = record.department ?? previous?.department;
    const shift = record.shift ?? previous?.shift;
    let next = record;
    if (department !== undefined) {
      next = { ...next, department };
    }
    if (shift !== undefined) {
      next = { ...next, shift };
    }
    this.write([...others, next]);
    return Promise.resolve();
  }

  remove(registration: string): Promise<void> {
    this.write(this.read().filter((item) => item.registration !== registration));
    return Promise.resolve();
  }

  private read(): EmployeeRecord[] {
    const raw = this.storage.getItem(this.key);
    if (raw === null) {
      return [];
    }
    try {
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return [];
      }
      return parsed.map(toRecord).filter((item): item is EmployeeRecord => item !== null);
    } catch {
      return [];
    }
  }

  private write(records: readonly EmployeeRecord[]): void {
    this.storage.setItem(this.key, JSON.stringify(records));
  }
}
