import {
  LOGIN_PATTERN,
  type AccountDirectory,
  type AccountRecord,
  type AccountRole,
} from './account';
import { MAX_ITERATIONS, MIN_ITERATIONS, type PasswordHash } from './passwordHash';

/** Subconjunto de `Storage` que o adaptador usa (facilita os testes). */
export interface AccountStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export const ACCOUNTS_STORAGE_KEY = 'hora-rotativa.accounts';

function isRole(value: unknown): value is AccountRole {
  return value === 'administrador' || value === 'rh';
}

function toPassword(value: unknown): PasswordHash | null {
  if (typeof value !== 'object' || value === null) {
    return null;
  }
  const raw = value as Record<string, unknown>;
  const iterations = raw['iterations'];
  if (typeof raw['salt'] !== 'string' || raw['salt'].length === 0) {
    return null;
  }
  if (typeof raw['hash'] !== 'string' || raw['hash'].length === 0) {
    return null;
  }
  if (typeof iterations !== 'number' || !Number.isInteger(iterations)) {
    return null;
  }
  if (iterations < MIN_ITERATIONS || iterations > MAX_ITERATIONS) {
    return null;
  }
  return { salt: raw['salt'], hash: raw['hash'], iterations };
}

function toAccount(value: unknown): AccountRecord | null {
  if (typeof value !== 'object' || value === null) {
    return null;
  }
  const raw = value as Record<string, unknown>;
  if (typeof raw['id'] !== 'string' || raw['id'].length === 0) {
    return null;
  }
  if (typeof raw['login'] !== 'string' || !LOGIN_PATTERN.test(raw['login'])) {
    return null;
  }
  if (typeof raw['name'] !== 'string' || raw['name'].trim().length < 2) {
    return null;
  }
  if (!isRole(raw['role'])) {
    return null;
  }
  const password = toPassword(raw['password']);
  if (password === null) {
    return null;
  }
  return {
    id: raw['id'],
    login: raw['login'],
    name: raw['name'].trim(),
    role: raw['role'],
    password,
  };
}

/** Logins persistidos neste computador. A senha já está derivada. */
export class LocalStorageAccountDirectory implements AccountDirectory {
  constructor(
    private readonly storage: AccountStorage,
    private readonly key: string = ACCOUNTS_STORAGE_KEY,
  ) {}

  list(): Promise<readonly AccountRecord[]> {
    return Promise.resolve(this.read());
  }

  save(account: AccountRecord): Promise<void> {
    const all = this.read();
    if (all.some((item) => item.login === account.login && item.id !== account.id)) {
      return Promise.reject(new Error('Este login já existe.'));
    }
    this.write([...all.filter((item) => item.id !== account.id), account]);
    return Promise.resolve();
  }

  remove(id: string): Promise<void> {
    this.write(this.read().filter((item) => item.id !== id));
    return Promise.resolve();
  }

  private read(): AccountRecord[] {
    const raw = this.storage.getItem(this.key);
    if (raw === null) {
      return [];
    }
    try {
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return [];
      }
      return parsed.map(toAccount).filter((item): item is AccountRecord => item !== null);
    } catch {
      return [];
    }
  }

  private write(accounts: readonly AccountRecord[]): void {
    this.storage.setItem(this.key, JSON.stringify(accounts));
  }
}
