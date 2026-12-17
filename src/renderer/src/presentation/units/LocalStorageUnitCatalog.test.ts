import { describe, expect, it } from 'vitest';
import { Unit } from '@domain/scheduling/Unit';
import { type StorageLike } from '@presentation/employees/LocalStorageEmployeeDirectory';
import { LocalStorageUnitCatalog } from './LocalStorageUnitCatalog';

class MapStorage implements StorageLike {
  private readonly map = new Map<string, string>();
  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }
}

const KEY = 'hora-rotativa.units';

describe('LocalStorageUnitCatalog', () => {
  it('começa com as unidades da operação', async () => {
    const catalog = new LocalStorageUnitCatalog(new MapStorage());
    const names = (await catalog.list()).map((unit) => unit.name);
    expect(names).toEqual(['Administrativo', 'Mooca', 'Loja 485', 'Loja 680']);
  });

  it('adiciona uma unidade e a relê', async () => {
    const catalog = new LocalStorageUnitCatalog(new MapStorage());
    await catalog.add('  Centro  ');

    expect(await catalog.list()).toContainEqual({ id: 'CENTRO', name: 'Centro', locked: false });
  });

  it('recusa nome vazio ou repetido', async () => {
    const catalog = new LocalStorageUnitCatalog(new MapStorage());
    await expect(catalog.add('   ')).rejects.toThrow('Informe o nome da unidade');
    await expect(catalog.add('Mooca')).rejects.toThrow('Já existe uma unidade com esse nome');
  });

  it('remove uma unidade criada e mantém a lista sem ela', async () => {
    const storage = new MapStorage();
    const catalog = new LocalStorageUnitCatalog(storage);
    await catalog.add('Centro');
    await catalog.remove('CENTRO');

    expect((await catalog.list()).map((unit) => unit.id)).not.toContain('CENTRO');
    expect(storage.getItem(KEY)).toContain('MOOCA');
  });

  it('renomeia unidade já preenchida e mantém o id', async () => {
    const storage = new MapStorage();
    const catalog = new LocalStorageUnitCatalog(storage);
    await catalog.rename(Unit.Mooca, '  Mooca Centro  ');

    expect(await catalog.list()).toContainEqual({
      id: Unit.Mooca,
      name: 'Mooca Centro',
      locked: true,
    });

    const again = new LocalStorageUnitCatalog(storage);
    expect((await again.list()).find((unit) => unit.id === Unit.Mooca)?.name).toBe('Mooca Centro');
  });

  it('renomeia unidade criada e recusa nome repetido ou vazio', async () => {
    const catalog = new LocalStorageUnitCatalog(new MapStorage());
    await catalog.add('Centro');
    await catalog.rename('CENTRO', 'Centro Norte');

    expect((await catalog.list()).find((unit) => unit.id === 'CENTRO')?.name).toBe('Centro Norte');
    await expect(catalog.rename('CENTRO', 'Mooca')).rejects.toThrow(
      'Já existe uma unidade com esse nome',
    );
    await expect(catalog.rename('CENTRO', '   ')).rejects.toThrow('Informe o nome da unidade');
    await expect(catalog.rename('NAO_EXISTE', 'Outra')).rejects.toThrow('Unidade desconhecida');
  });

  it('remove Administrativo ou Mooca e não os repõe na leitura seguinte', async () => {
    const storage = new MapStorage();
    const catalog = new LocalStorageUnitCatalog(storage);
    await catalog.remove(Unit.Mooca);

    expect((await catalog.list()).map((unit) => unit.id)).not.toContain(Unit.Mooca);
    const again = new LocalStorageUnitCatalog(storage);
    expect((await again.list()).map((unit) => unit.id)).not.toContain(Unit.Mooca);
    expect((await again.list()).map((unit) => unit.id)).toContain(Unit.Administrativo);
  });

  it('não repõe uma unidade removida na próxima leitura', async () => {
    const storage = new MapStorage();
    const catalog = new LocalStorageUnitCatalog(storage);
    await catalog.remove(Unit.Loja485);

    const again = new LocalStorageUnitCatalog(storage);
    expect((await again.list()).map((unit) => unit.id)).not.toContain(Unit.Loja485);
    expect((await again.list()).map((unit) => unit.id)).toContain(Unit.Administrativo);
  });
});
