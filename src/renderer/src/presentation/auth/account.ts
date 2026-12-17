import type { PasswordHash } from './passwordHash';

/** Administrador controla quem entra. RH usa a plataforma, sem gerir acessos. */
export type AccountRole = 'administrador' | 'rh';

export interface AccountRecord {
  readonly id: string;
  readonly login: string;
  readonly name: string;
  readonly role: AccountRole;
  readonly password: PasswordHash;
}

/** Conta sem o segredo, para a tela e para a sessão. */
export interface PublicAccount {
  readonly id: string;
  readonly login: string;
  readonly name: string;
  readonly role: AccountRole;
}

export type SessionUser = PublicAccount;

export interface AccountDraft {
  readonly id: string | null;
  readonly name: string;
  readonly login: string;
  readonly password: string;
  readonly role: AccountRole;
}

/** 3 a 32 caracteres, já em minúsculas: letra ou número, depois letra, número, ponto, _ ou -. */
export const LOGIN_PATTERN = /^[a-z0-9][a-z0-9._-]{2,31}$/;

export function normalizeLogin(value: string): string {
  return value.trim().toLowerCase();
}

export function roleLabel(role: AccountRole): string {
  return role === 'administrador' ? 'Administrador' : 'RH';
}

export function toPublicAccount(account: AccountRecord): PublicAccount {
  return {
    id: account.id,
    login: account.login,
    name: account.name,
    role: account.role,
  };
}

/**
 * Porta do cadastro de logins.
 * A implementação grava no `localStorage`; a senha já chega derivada.
 */
export interface AccountDirectory {
  list(): Promise<readonly AccountRecord[]>;
  save(account: AccountRecord): Promise<void>;
  remove(id: string): Promise<void>;
}
