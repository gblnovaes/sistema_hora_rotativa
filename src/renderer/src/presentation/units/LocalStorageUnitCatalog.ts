import type { StorageLike } from '@presentation/employees/LocalStorageEmployeeDirectory';
import {
  BUILTIN_UNITS,
  isUnitId,
  unitIdFromName,
  type UnitCatalog,
  type UnitRecord,
} from './unitCatalog';

const DEFAULT_KEY = 'hora-rotativa.units';
const LOCKED = new Map(BUILTIN_UNITS.filter((unit) => unit.locked).map((unit) => [unit.id, unit]));

function sameName(left: string, right: string): boolean {
  return unitIdFromName(left) === unitIdFromName(right) && unitIdFromName(left).length > 0;
}

function toRecord(value: unknown): UnitRecord | null {
  if (typeof value !== 'object' || value === null) {
    return null;
  }
  const raw = value as Record<string, unknown>;
  if (typeof raw['id'] !== 'string' || !isUnitId(raw['id']) || typeof raw['name'] !== 'string') {
    return null;
  }
  const name = raw['name'].trim();
  if (name.length === 0) {
    return null;
  }
  return { id: raw['id'], name, locked: LOCKED.has(raw['id']) };
}

/** Mantém a ordem gravada e o nome escolhido. Não repõe unidade que o usuário removeu. */
function canonicalize(units: readonly UnitRecord[]): UnitRecord[] {
  const seen = new Set<string>();
  const result: UnitRecord[] = [];
  for (const unit of units) {
    if (seen.has(unit.id)) {
      continue;
    }
    result.push({ ...unit, locked: LOCKED.has(unit.id) });
    seen.add(unit.id);
  }
  return result;
}

function settle(action: () => void): Promise<void> {
  try {
    action();
    return Promise.resolve();
  } catch (error) {
    return Promise.reject(error instanceof Error ? error : new Error(String(error)));
  }
}

function checkedName(name: string): string {
  const trimmed = name.trim();
  if (trimmed.length === 0) {
    throw new Error('Informe o nome da unidade');
  }
  if (trimmed.length > 40) {
    throw new Error('O nome da unidade deve ter no máximo 40 caracteres');
  }
  if (!isUnitId(unitIdFromName(trimmed))) {
    throw new Error('Informe um nome com letras ou números');
  }
  return trimmed;
}

/** Cadastro de unidades persistido em `localStorage` (ou outro `Storage`). */
export class LocalStorageUnitCatalog implements UnitCatalog {
  constructor(
    private readonly storage: StorageLike,
    private readonly key: string = DEFAULT_KEY,
  ) {}

  list(): Promise<readonly UnitRecord[]> {
    return Promise.resolve(this.read());
  }

  add(name: string): Promise<void> {
    return settle(() => {
      const trimmed = checkedName(name);
      const id = unitIdFromName(trimmed);
      const all = this.read();
      if (this.taken(all, trimmed, id)) {
        throw new Error('Já existe uma unidade com esse nome');
      }
      this.write([...all, { id, name: trimmed, locked: false }]);
    });
  }

  rename(id: string, name: string): Promise<void> {
    return settle(() => {
      const trimmed = checkedName(name);
      const all = this.read();
      const current = all.find((unit) => unit.id === id);
      if (current === undefined) {
        throw new Error('Unidade desconhecida');
      }
      if (this.taken(all, trimmed, unitIdFromName(trimmed), id)) {
        throw new Error('Já existe uma unidade com esse nome');
      }
      this.write(all.map((unit) => (unit.id === id ? { ...unit, name: trimmed } : unit)));
    });
  }

  remove(id: string): Promise<void> {
    return settle(() => {
      const all = this.read();
      const current = all.find((unit) => unit.id === id);
      if (current === undefined) {
        return;
      }
      this.write(all.filter((unit) => unit.id !== id));
    });
  }

  private read(): UnitRecord[] {
    const raw = this.storage.getItem(this.key);
    if (raw === null) {
      return [...BUILTIN_UNITS];
    }
    try {
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return [...BUILTIN_UNITS];
      }
      return canonicalize(parsed.map(toRecord).filter((item): item is UnitRecord => item !== null));
    } catch {
      return [...BUILTIN_UNITS];
    }
  }

  private write(units: readonly UnitRecord[]): void {
    this.storage.setItem(this.key, JSON.stringify(canonicalize(units)));
  }

  /** `except` é a própria unidade, no caso de manter ou trocar o nome dela. */
  private taken(units: readonly UnitRecord[], name: string, id: string, except?: string): boolean {
    return units.some(
      (unit) => unit.id !== except && (unit.id === id || sameName(unit.name, name)),
    );
  }
}
