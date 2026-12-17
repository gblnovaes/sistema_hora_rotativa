import { describe, expect, it } from 'vitest';
import { AuthViewModel } from './AuthViewModel';
import { LocalStorageAccountDirectory } from './LocalStorageAccountDirectory';
import type { AccountDraft } from './account';
import { MemorySessionStore } from './sessionStore';

class MapStorage {
  private readonly map = new Map<string, string>();
  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }
}

function setup(storage: MapStorage = new MapStorage()): {
  vm: AuthViewModel;
  sessions: MemorySessionStore;
  directory: LocalStorageAccountDirectory;
  storage: MapStorage;
} {
  const sessions = new MemorySessionStore();
  const directory = new LocalStorageAccountDirectory(storage);
  const vm = new AuthViewModel(directory, sessions, 1_000);
  return { vm, sessions, directory, storage };
}

async function signIn(vm: AuthViewModel, login: string, password: string): Promise<void> {
  await vm.load();
  await vm.login(login, password);
}

describe('AuthViewModel', () => {
  it('abre só com login e já traz master, jordana e leiticia', async () => {
    const { vm } = setup();
    await vm.load();

    expect(vm.store.getState().ready).toBe(true);
    expect(vm.store.getState().session).toBeNull();
    expect(
      vm.store
        .getState()
        .accounts.map((item) => item.login)
        .sort(),
    ).toEqual(['jordana', 'leiticia', 'master']);
    expect(vm.store.getState().accounts.find((item) => item.login === 'leiticia')?.role).toBe('rh');
    expect(vm.store.getState().accounts.find((item) => item.login === 'master')?.role).toBe(
      'administrador',
    );
  });

  it('entra com as senhas fixas e recusa senha errada', async () => {
    const { vm } = setup();
    await signIn(vm, 'master', 'errada');
    expect(vm.store.getState().session).toBeNull();
    expect(vm.store.getState().error).toBe('Login ou senha incorretos.');

    await vm.login('MASTER', 'maste@123');
    expect(vm.store.getState().session).toMatchObject({ login: 'master', name: 'Master' });

    vm.logout();
    await vm.login('jordana', 'jordan@123');
    expect(vm.store.getState().session?.login).toBe('jordana');

    vm.logout();
    await vm.login('leiticia', 'rh@2070');
    expect(vm.store.getState().session).toMatchObject({ login: 'leiticia', role: 'rh' });
  });

  it('deixa a Jordana criar usuário de RH e recusa login duplicado', async () => {
    const { vm } = setup();
    await signIn(vm, 'jordana', 'jordan@123');

    await vm.saveAccount({
      id: null,
      name: 'Paula RH',
      login: 'paula',
      password: 'folgas',
      role: 'administrador',
    });
    expect(vm.store.getState().error).toBeNull();
    expect(vm.store.getState().accounts.find((item) => item.login === 'paula')?.role).toBe('rh');

    await vm.saveAccount({
      id: null,
      name: 'Outra',
      login: 'PAULA',
      password: 'folgas',
      role: 'rh',
    });
    expect(vm.store.getState().error).toMatch(/já existe/);
  });

  it('não deixa a Leiticia criar nem remover usuário', async () => {
    const { vm } = setup();
    await signIn(vm, 'leiticia', 'rh@2070');
    const before = vm.store.getState().accounts.map((item) => item.login);

    await vm.saveAccount({
      id: null,
      name: 'Paulo RH',
      login: 'paulo',
      password: 'folgas',
      role: 'rh',
    });
    expect(vm.store.getState().error).toMatch(/master e a Jordana/);
    expect(vm.store.getState().accounts.map((item) => item.login)).toEqual(before);

    const master = vm.store.getState().accounts.find((item) => item.login === 'master');
    if (master === undefined) {
      throw new Error('master esperado');
    }
    await vm.remove(master.id);
    expect(vm.store.getState().error).toMatch(/master e a Jordana/);
    expect(vm.store.getState().accounts.map((item) => item.login)).toEqual(before);
  });

  it('não remove nem troca o login do master e da Jordana', async () => {
    const { vm } = setup();
    await signIn(vm, 'master', 'maste@123');
    const jordana = vm.store.getState().accounts.find((item) => item.login === 'jordana');
    if (jordana === undefined) {
      throw new Error('jordana esperada');
    }

    await vm.remove(jordana.id);
    expect(vm.store.getState().error).toMatch(/não podem ser removidos/);

    await vm.saveAccount({
      id: jordana.id,
      name: 'Jordana',
      login: 'outro',
      password: '',
      role: 'rh',
    });
    expect(vm.store.getState().error).toMatch(/não muda/);
    expect(vm.store.getState().accounts.find((item) => item.id === jordana.id)?.login).toBe(
      'jordana',
    );
    expect(vm.store.getState().accounts.find((item) => item.id === jordana.id)?.role).toBe(
      'administrador',
    );
  });

  it('troca a senha de um usuário novo e não restaura a senha fixa se ela já mudou', async () => {
    const storage = new MapStorage();
    const first = setup(storage);
    await signIn(first.vm, 'jordana', 'jordan@123');
    await first.vm.saveAccount({
      id: null,
      name: 'Paula RH',
      login: 'paula',
      password: 'folgas',
      role: 'rh',
    });
    const paula = first.vm.store.getState().accounts.find((item) => item.login === 'paula');
    if (paula === undefined) {
      throw new Error('paula esperada');
    }
    const draft: AccountDraft = {
      id: paula.id,
      name: 'Paula Lima',
      login: 'paula',
      password: 'nova-senha',
      role: 'administrador',
    };
    await first.vm.saveAccount(draft);
    expect(first.vm.store.getState().error).toBeNull();
    expect(first.vm.store.getState().accounts.find((item) => item.login === 'paula')?.role).toBe(
      'rh',
    );

    first.vm.logout();
    await first.vm.login('paula', 'folgas');
    expect(first.vm.store.getState().session).toBeNull();
    await first.vm.login('paula', 'nova-senha');
    expect(first.vm.store.getState().session?.name).toBe('Paula Lima');

    const master = first.vm.store.getState().accounts.find((item) => item.login === 'master');
    if (master === undefined) {
      throw new Error('master esperado');
    }
    first.vm.logout();
    await first.vm.login('jordana', 'jordan@123');
    await first.vm.saveAccount({
      id: master.id,
      name: 'Master',
      login: 'master',
      password: 'outra-chave',
      role: 'rh',
    });

    const again = setup(storage);
    await again.vm.load();
    await again.vm.login('master', 'maste@123');
    expect(again.vm.store.getState().session).toBeNull();
    await again.vm.login('master', 'outra-chave');
    expect(again.vm.store.getState().session?.login).toBe('master');
    expect(again.vm.store.getState().session?.role).toBe('administrador');
  });

  it('descarta sessão de conta que não existe mais', async () => {
    const sessions = new MemorySessionStore();
    sessions.write({
      id: 'sumiu',
      login: 'sumiu',
      name: 'Sumiu',
      role: 'rh',
    });
    const vm = new AuthViewModel(
      new LocalStorageAccountDirectory(new MapStorage()),
      sessions,
      1_000,
    );

    await vm.load();

    expect(vm.store.getState().session).toBeNull();
    expect(sessions.read()).toBeNull();
  });
});
