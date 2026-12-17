import { useEffect, useState } from 'react';
import { LocalStorageUnitCatalog } from './LocalStorageUnitCatalog';
import { BUILTIN_UNITS, type UnitRecord } from './unitCatalog';

/** Nomes gravados no cadastro, inclusive os que o usuário alterou nas unidades fixas. */
export function useUnitCatalog(): readonly UnitRecord[] {
  const [catalog, setCatalog] = useState<readonly UnitRecord[]>(BUILTIN_UNITS);

  useEffect(() => {
    void new LocalStorageUnitCatalog(window.localStorage).list().then(setCatalog);
  }, []);

  return catalog;
}
