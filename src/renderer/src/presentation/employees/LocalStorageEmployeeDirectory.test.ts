import { describe, expect, it } from 'vitest';
import { LocalStorageEmployeeDirectory, type StorageLike } from './LocalStorageEmployeeDirectory';
import { Unit } from '@domain/scheduling/Unit';

class MapStorage implements StorageLike {
  private readonly map = new Map<string, string>();
  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }
  seed(key: string, value: string): void {
    this.map.set(key, value);
  }
}

const KEY = 'hora-rotativa.employees';

describe('LocalStorageEmployeeDirectory', () => {
  it('começa vazio', async () => {
    const directory = new LocalStorageEmployeeDirectory(new MapStorage());
    expect(await directory.list()).toEqual([]);
  });

  it('salva e lê um colaborador', async () => {
    const directory = new LocalStorageEmployeeDirectory(new MapStorage());
    await directory.save({ registration: '1377', name: 'Agatha', unit: Unit.Mooca });
    expect(await directory.list()).toEqual([
      { registration: '1377', name: 'Agatha', unit: Unit.Mooca },
    ]);
  });

  it('atualiza em vez de duplicar quando a matrícula se repete', async () => {
    const directory = new LocalStorageEmployeeDirectory(new MapStorage());
    await directory.save({ registration: '1', name: 'Antigo', unit: Unit.Mooca });
    await directory.save({ registration: '1', name: 'Novo', unit: Unit.Administrativo });

    const all = await directory.list();
    expect(all).toHaveLength(1);
    expect(all[0]).toEqual({ registration: '1', name: 'Novo', unit: Unit.Administrativo });
  });

  it('remove um colaborador', async () => {
    const directory = new LocalStorageEmployeeDirectory(new MapStorage());
    await directory.save({ registration: '1', name: 'A', unit: Unit.Mooca });
    await directory.save({ registration: '2', name: 'B', unit: Unit.Mooca });
    await directory.remove('1');

    expect((await directory.list()).map((item) => item.registration)).toEqual(['2']);
  });

  it('guarda mais de uma unidade e relê a lista', async () => {
    const directory = new LocalStorageEmployeeDirectory(new MapStorage());
    await directory.save({
      registration: '1',
      name: 'Ana',
      unit: Unit.Mooca,
      units: [Unit.Mooca, Unit.Administrativo],
    });

    expect(await directory.list()).toEqual([
      {
        registration: '1',
        name: 'Ana',
        unit: Unit.Mooca,
        units: [Unit.Mooca, Unit.Administrativo],
      },
    ]);
  });

  it('ignora conteúdo corrompido ou registros inválidos', async () => {
    const storage = new MapStorage();
    storage.seed(KEY, 'isto não é json');
    expect(await new LocalStorageEmployeeDirectory(storage).list()).toEqual([]);

    storage.seed(KEY, JSON.stringify([{ registration: '1', name: 'X', unit: 'não vale' }, 42]));
    expect(await new LocalStorageEmployeeDirectory(storage).list()).toEqual([]);

    storage.seed(
      KEY,
      JSON.stringify([{ registration: '1', name: 'Ana', unit: Unit.Mooca, units: ['não vale'] }]),
    );
    expect(await new LocalStorageEmployeeDirectory(storage).list()).toEqual([]);
  });

  it('guarda o departamento e o mantém quando a gravação seguinte não informa um', async () => {
    const directory = new LocalStorageEmployeeDirectory(new MapStorage());
    await directory.save({
      registration: '1',
      name: 'Ana',
      unit: Unit.Mooca,
      department: 'Expedição',
    });
    await directory.save({ registration: '1', name: 'Ana Maria', unit: Unit.Mooca });

    expect(await directory.list()).toEqual([
      { registration: '1', name: 'Ana Maria', unit: Unit.Mooca, department: 'Expedição' },
    ]);
  });

  it('guarda o horário e o mantém quando o colaborador é editado sem horário', async () => {
    const directory = new LocalStorageEmployeeDirectory(new MapStorage());
    await directory.save({
      registration: '1',
      name: 'Ana',
      unit: Unit.Mooca,
      shift: '08:00h as 17:24h',
    });
    await directory.save({ registration: '1', name: 'Ana Maria', unit: Unit.Mooca });

    expect(await directory.list()).toEqual([
      { registration: '1', name: 'Ana Maria', unit: Unit.Mooca, shift: '08:00h as 17:24h' },
    ]);
  });
});
