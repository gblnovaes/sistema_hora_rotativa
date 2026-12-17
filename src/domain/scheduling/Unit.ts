import { WeekDay, WEEK_DAYS } from './WeekDay';

/**
 * Unidades da operação.
 * Administrativo folga sábado e domingo.
 * As demais seguem a Mooca: domingo fixo e 1 folga rotativa, de segunda a sábado.
 */
export const Unit = {
  Administrativo: 'ADMINISTRATIVO',
  Mooca: 'MOOCA',
  Loja485: 'LOJA_485',
  Loja680: 'LOJA_680',
} as const;

export type Unit = (typeof Unit)[keyof typeof Unit];

/** Toda semana tem exatamente 2 folgas por colaborador (regra R1). */
export const REST_DAYS_PER_WEEK = 2;

/**
 * Política de folga de uma unidade.
 * - `fixedRestDays`: folgas fixas (ex.: domingo, ou sábado e domingo).
 * - `rotatingRestCount`: quantas folgas rotativas a unidade distribui por semana.
 * - `rotatingRestCandidates`: dias em que a folga rotativa pode cair.
 *
 * Invariante: `fixedRestDays.length + rotatingRestCount === REST_DAYS_PER_WEEK`.
 */
export interface UnitPolicy {
  readonly unit: Unit;
  readonly fixedRestDays: readonly WeekDay[];
  readonly rotatingRestCount: number;
  readonly rotatingRestCandidates: readonly WeekDay[];
}

const administrativo: UnitPolicy = {
  unit: Unit.Administrativo,
  fixedRestDays: [WeekDay.Saturday, WeekDay.Sunday],
  rotatingRestCount: 0,
  rotatingRestCandidates: [],
};

/** Domingo fixo e 1 folga rotativa de segunda a sábado — a regra da Mooca. */
function sundayPlusRotating(unit: Unit): UnitPolicy {
  return {
    unit,
    fixedRestDays: [WeekDay.Sunday],
    rotatingRestCount: 1,
    rotatingRestCandidates: WEEK_DAYS.filter((day) => day !== WeekDay.Sunday),
  };
}

export const UNIT_POLICIES: Readonly<Partial<Record<Unit, UnitPolicy>>> = {
  [Unit.Administrativo]: administrativo,
  [Unit.Mooca]: sundayPlusRotating(Unit.Mooca),
  [Unit.Loja485]: sundayPlusRotating(Unit.Loja485),
  [Unit.Loja680]: sundayPlusRotating(Unit.Loja680),
};

const KNOWN_UNITS = new Set<string>(Object.values(Unit));

/** Verdadeiro quando o id é uma das unidades conhecidas pelo domínio. */
export function isKnownUnit(value: string): value is Unit {
  return KNOWN_UNITS.has(value);
}

/**
 * Verdadeiro quando a unidade já tem regra de folga e pode entrar na escala gerada.
 * Unidades cadastradas depois, sem política, ficam de fora.
 */
export function hasSchedulePolicy(unit: string): boolean {
  return isKnownUnit(unit) && UNIT_POLICIES[unit] !== undefined;
}

/** Unidades que o escalonador sabe planejar, na ordem do cadastro. */
export function scheduledUnits(): readonly Unit[] {
  return Object.values(Unit).filter((unit) => hasSchedulePolicy(unit));
}

export function policyOf(unit: Unit): UnitPolicy {
  const policy = UNIT_POLICIES[unit];
  if (policy === undefined) {
    throw new Error(`Unidade ${unit} ainda não tem regra de folga`);
  }
  return policy;
}
