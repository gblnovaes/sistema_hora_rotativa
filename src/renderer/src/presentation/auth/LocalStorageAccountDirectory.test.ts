import { describe, expect, it } from 'vitest';
import { ACCOUNTS_STORAGE_KEY, LocalStorageAccountDirectory } from './LocalStorageAccountDirectory';
import type { AccountRecord } from './account';

class MapStorage {
  private readonly map = new Map<string, string>();
  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }
}

const PASSWORD = { salt: 'YQ==', hash: 'YQ==', iterations: 1_000 };

function account(overrides: Partial<AccountRecord> = {}): AccountRecord {
  return {
    id: '1',
    login: 'ana',
    name: 'Ana Lima',
    role: 'administrador',
    password: PASSWORD,
    ...overrides,
  };
}

describe('LocalStorageAccountDirectory', () => {
  it('grava, lista e remove sem devolver a senha alterada', async () => {
    const directory = new LocalStorageAccountDirectory(new MapStorage());
    await directory.save(account());
    await directory.save(account({ id: '2', login: 'bia', name: 'Bia', role: 'rh' }));

    expect((await directory.list()).map((item) => item.login)).toEqual(['ana', 'bia']);
    await directory.remove('1');
    expect((await directory.list()).map((item) => item.id)).toEqual(['2']);
  });

  it('recusa login repetido e ignora registro inválido', async () => {
    const storage = new MapStorage();
    const directory = new LocalStorageAccountDirectory(storage);
    await directory.save(account());
    await expect(directory.save(account({ id: '9' }))).rejects.toThrow(/já existe/);

    storage.setItem(
      ACCOUNTS_STORAGE_KEY,
      JSON.stringify([
        account(),
        { id: '3', login: 'sem-senha', name: 'Sem Senha', role: 'administrador' },
        {
          id: '4',
          login: 'caos',
          name: 'Caos',
          role: 'colaborador',
          password: PASSWORD,
        },
      ]),
    );

    const listed = await directory.list();
    expect(listed.map((item) => item.login)).toEqual(['ana']);
  });

  it('trata armazenamento corrompido como vazio', async () => {
    const storage = new MapStorage();
    storage.setItem(ACCOUNTS_STORAGE_KEY, '{');
    const directory = new LocalStorageAccountDirectory(storage);

    expect(await directory.list()).toEqual([]);
  });
});
