import type { SessionUser } from './account';

export const SESSION_STORAGE_KEY = 'hora-rotativa.session';

export interface SessionStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** Sessão deste uso do aplicativo. Some quando a janela fecha. */
export interface SessionStore {
  read(): SessionUser | null;
  write(session: SessionUser | null): void;
}

export class MemorySessionStore implements SessionStore {
  private current: SessionUser | null = null;

  read(): SessionUser | null {
    return this.current;
  }

  write(session: SessionUser | null): void {
    this.current = session;
  }
}

function isRole(value: unknown): value is SessionUser['role'] {
  return value === 'administrador' || value === 'rh';
}

function toSession(value: unknown): SessionUser | null {
  if (typeof value !== 'object' || value === null) {
    return null;
  }
  const raw = value as Record<string, unknown>;
  if (
    typeof raw['id'] !== 'string' ||
    typeof raw['login'] !== 'string' ||
    typeof raw['name'] !== 'string'
  ) {
    return null;
  }
  if (!isRole(raw['role'])) {
    return null;
  }
  return {
    id: raw['id'],
    login: raw['login'],
    name: raw['name'],
    role: raw['role'],
  };
}

export class BrowserSessionStore implements SessionStore {
  constructor(
    private readonly storage: SessionStorageLike,
    private readonly key: string = SESSION_STORAGE_KEY,
  ) {}

  read(): SessionUser | null {
    const raw = this.storage.getItem(this.key);
    if (raw === null) {
      return null;
    }
    try {
      return toSession(JSON.parse(raw) as unknown);
    } catch {
      return null;
    }
  }

  write(session: SessionUser | null): void {
    if (session === null) {
      this.storage.removeItem(this.key);
      return;
    }
    this.storage.setItem(this.key, JSON.stringify(session));
  }
}
