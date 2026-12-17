import { createStore, type StoreApi } from 'zustand/vanilla';
import {
  normalizeLogin,
  toPublicAccount,
  LOGIN_PATTERN,
  type AccountDirectory,
  type AccountDraft,
  type AccountRecord,
  type PublicAccount,
  type SessionUser,
} from './account';
import { BUILT_IN_ACCOUNTS, canManageAccess } from './builtInAccounts';
import { hashPassword, verifyPassword, type PasswordHash } from './passwordHash';
import type { SessionStore } from './sessionStore';

export interface AuthState {
  readonly ready: boolean;
  readonly session: SessionUser | null;
  readonly accounts: readonly PublicAccount[];
  readonly error: string | null;
  readonly busy: boolean;
}

/**
 * ViewModel do acesso (MVVM). A senha só entra para ser conferida ou derivada;
 * o store da tela nunca recebe o segredo.
 */
export class AuthViewModel {
  readonly store: StoreApi<AuthState>;
  private records: readonly AccountRecord[] = [];

  constructor(
    private readonly accounts: AccountDirectory,
    private readonly sessions: SessionStore,
    private readonly iterations: number,
  ) {
    this.store = createStore<AuthState>()(() => ({
      ready: false,
      session: null,
      accounts: [],
      error: null,
      busy: false,
    }));
  }

  async load(): Promise<void> {
    await this.ensureBuiltIn();
    await this.publishAccounts();
    const stored = this.sessions.read();
    const account =
      stored === null ? undefined : this.records.find((item) => item.id === stored.id);
    if (account === undefined) {
      this.sessions.write(null);
      this.store.setState({ ready: true, session: null, busy: false, error: null });
      return;
    }
    this.enter(account, true);
  }

  async login(login: string, password: string): Promise<void> {
    this.begin();
    const account = (await this.accounts.list()).find(
      (item) => item.login === normalizeLogin(login),
    );
    if (account === undefined || !(await verifyPassword(password, account.password))) {
      this.reject('Login ou senha incorretos.');
      return;
    }
    this.records = await this.accounts.list();
    this.enter(account, false);
  }

  logout(): void {
    this.sessions.write(null);
    this.store.setState({ session: null, error: null });
  }

  dismissError(): void {
    this.store.setState({ error: null });
  }

  async saveAccount(draft: AccountDraft): Promise<void> {
    this.begin();
    if (!this.managerOn()) {
      this.reject('Só o master e a Jordana criam usuários.');
      return;
    }
    await this.publishAccounts();
    const previous =
      draft.id === null ? null : (this.records.find((item) => item.id === draft.id) ?? null);
    if (draft.id !== null && previous === null) {
      this.reject('Usuário não encontrado.');
      return;
    }
    const account = await this.build(draft, previous);
    if (account === null) {
      return;
    }
    await this.persist(account);
  }

  async remove(id: string): Promise<void> {
    this.begin();
    if (!this.managerOn()) {
      this.reject('Só o master e a Jordana criam usuários.');
      return;
    }
    const target = this.records.find((item) => item.id === id);
    if (target === undefined) {
      this.reject('Usuário não encontrado.');
      return;
    }
    if (canManageAccess(target.login)) {
      this.reject('O master e a Jordana não podem ser removidos.');
      return;
    }
    await this.accounts.remove(id);
    await this.publishAccounts();
    this.store.setState({ busy: false, error: null });
  }

  private async persist(account: AccountRecord): Promise<void> {
    try {
      await this.accounts.save(account);
    } catch (error) {
      this.reject(error instanceof Error ? error.message : 'Não foi possível salvar o login.');
      return;
    }
    await this.publishAccounts();
    if (this.store.getState().session?.id === account.id) {
      this.enter(account, false);
      return;
    }
    if (this.store.getState().session === null) {
      this.enter(account, false);
      return;
    }
    this.store.setState({ busy: false, error: null });
  }

  private async build(
    draft: AccountDraft,
    previous: AccountRecord | null,
  ): Promise<AccountRecord | null> {
    try {
      const name = draft.name.trim();
      if (name.length < 2) {
        throw new Error('Informe o nome.');
      }
      const login = normalizeLogin(draft.login);
      if (previous !== null && canManageAccess(previous.login) && login !== previous.login) {
        throw new Error('O login do master e da Jordana não muda.');
      }
      if (!LOGIN_PATTERN.test(login)) {
        throw new Error(
          'O login precisa ter de 3 a 32 caracteres: letras, números, ponto, _ ou -.',
        );
      }
      if (this.records.some((item) => item.login === login && item.id !== previous?.id)) {
        throw new Error('Este login já existe.');
      }
      if (previous === null && canManageAccess(login)) {
        throw new Error('Este login já pertence ao master ou à Jordana.');
      }
      const password = await this.passwordFor(draft.password, previous?.password ?? null);
      const role = previous !== null && canManageAccess(previous.login) ? previous.role : 'rh';
      return {
        id: previous?.id ?? globalThis.crypto.randomUUID(),
        login,
        name,
        role,
        password,
      };
    } catch (error) {
      this.reject(error instanceof Error ? error.message : 'Não foi possível salvar o login.');
      return null;
    }
  }

  private async passwordFor(
    password: string,
    previous: PasswordHash | null,
  ): Promise<PasswordHash> {
    if (previous !== null && password.length === 0) {
      return previous;
    }
    if (password.length < 6) {
      throw new Error('A senha precisa ter pelo menos 6 caracteres.');
    }
    if (password.length > 128) {
      throw new Error('A senha pode ter no máximo 128 caracteres.');
    }
    return hashPassword(password, this.iterations);
  }

  private async publishAccounts(): Promise<void> {
    this.records = await this.accounts.list();
    const accounts = this.records.map(toPublicAccount).sort((left, right) => {
      const byName = left.name.localeCompare(right.name, 'pt-BR');
      return byName === 0 ? left.login.localeCompare(right.login, 'pt-BR') : byName;
    });
    this.store.setState({ accounts });
  }

  private async ensureBuiltIn(): Promise<void> {
    const existing = new Set((await this.accounts.list()).map((account) => account.login));
    for (const builtIn of BUILT_IN_ACCOUNTS) {
      if (existing.has(builtIn.login)) {
        continue;
      }
      await this.accounts.save({
        id: globalThis.crypto.randomUUID(),
        login: builtIn.login,
        name: builtIn.name,
        role: builtIn.role,
        password: await hashPassword(builtIn.password, this.iterations),
      });
    }
  }

  /** Quem está logado pode criar usuário. */
  private managerOn(): boolean {
    const login = this.store.getState().session?.login;
    return login !== undefined && canManageAccess(login);
  }

  private begin(): void {
    this.store.setState({ busy: true, error: null });
  }

  private reject(message: string): void {
    this.store.setState({ error: message, busy: false });
  }

  /** `keepReady` no load: a tela só abre depois que a sessão foi lida. */
  private enter(account: AccountRecord, keepReady: boolean): void {
    const session = toPublicAccount(account);
    this.sessions.write(session);
    this.store.setState({
      session,
      busy: false,
      error: null,
      ...(keepReady ? { ready: true } : {}),
    });
  }
}
