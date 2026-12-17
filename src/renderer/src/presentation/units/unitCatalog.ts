import { Unit } from '@domain/scheduling/Unit';

/** Identificador estável gravado no colaborador. */
export const UNIT_ID = /^[A-Z0-9_]+$/;

export function isUnitId(value: string): boolean {
  return UNIT_ID.test(value);
}

/** Unidade como a tela de cadastro a manipula. */
export interface UnitRecord {
  readonly id: string;
  readonly name: string;
  /** Unidade que já veio no cadastro. O nome e a exclusão seguem as demais. */
  readonly locked: boolean;
}

/**
 * Porta do cadastro de unidades no renderer.
 * Assíncrona para poder ser trocada por IPC sem mudar o ViewModel.
 */
export interface UnitCatalog {
  list(): Promise<readonly UnitRecord[]>;
  add(name: string): Promise<void>;
  /** Troca o nome. O id permanece, para a escala e os colaboradores continuarem apontando para a mesma unidade. */
  rename(id: string, name: string): Promise<void>;
  remove(id: string): Promise<void>;
}

/** Unidades que já existem na operação. Só as duas primeiras ficam travadas. */
export const BUILTIN_UNITS: readonly UnitRecord[] = [
  { id: Unit.Administrativo, name: 'Administrativo', locked: true },
  { id: Unit.Mooca, name: 'Mooca', locked: true },
  { id: Unit.Loja485, name: 'Loja 485', locked: false },
  { id: Unit.Loja680, name: 'Loja 680', locked: false },
];

/** `LOJA_CENTRO` a partir de "Loja Centro". Vazio quando o nome não tem letra nem número. */
export function unitIdFromName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);
}
