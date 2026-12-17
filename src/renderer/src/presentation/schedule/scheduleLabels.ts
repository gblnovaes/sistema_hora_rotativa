import { DayAssignment } from '@domain/scheduling/DayAssignment';
import { WeekDay } from '@domain/scheduling/WeekDay';
import { isKnownUnit, Unit } from '@domain/scheduling/Unit';
import { palette } from '@presentation/theme/tokens';

export const DAY_LABEL: Record<WeekDay, string> = {
  [WeekDay.Monday]: 'Seg',
  [WeekDay.Tuesday]: 'Ter',
  [WeekDay.Wednesday]: 'Qua',
  [WeekDay.Thursday]: 'Qui',
  [WeekDay.Friday]: 'Sex',
  [WeekDay.Saturday]: 'Sáb',
  [WeekDay.Sunday]: 'Dom',
};

export const UNIT_LABEL: Record<Unit, string> = {
  [Unit.Administrativo]: 'Administrativo',
  [Unit.Mooca]: 'Mooca',
  [Unit.Loja485]: 'Loja 485',
  [Unit.Loja680]: 'Loja 680',
};

/** Nome de exibição. Unidades criadas no cadastro usam o próprio id quando o nome não está aqui. */
export function unitName(unit: string): string {
  return isKnownUnit(unit) ? UNIT_LABEL[unit] : unit;
}

/** Nome gravado no cadastro, quando houver. O id fixo continua sendo só o identificador. */
export function unitDisplayName(
  unit: string,
  catalog: readonly { readonly id: string; readonly name: string }[],
): string {
  return catalog.find((item) => item.id === unit)?.name ?? unitName(unit);
}

const ASSIGNMENT: Record<
  DayAssignment,
  { readonly label: string; readonly background: string; readonly color: string }
> = {
  [DayAssignment.Work]: {
    label: 'Trabalho',
    background: palette.domain.work,
    color: palette.primary.contrast,
  },
  [DayAssignment.FixedRest]: {
    label: 'Fixa',
    background: palette.domain.fixedRest,
    color: palette.neutral[0],
  },
  [DayAssignment.RotatingRest]: {
    label: 'Folga',
    background: palette.domain.rotatingRest,
    color: palette.neutral[900],
  },
  [DayAssignment.Rest]: {
    label: 'Folga',
    background: palette.domain.fixedRest,
    color: palette.neutral[0],
  },
  [DayAssignment.Vacation]: {
    label: 'Férias',
    background: palette.domain.vacation,
    color: palette.neutral[0],
  },
  [DayAssignment.Inss]: {
    label: 'INSS',
    background: palette.domain.inss,
    color: palette.neutral[0],
  },
};

export function assignmentMeta(assignment: DayAssignment): {
  readonly label: string;
  readonly background: string;
  readonly color: string;
} {
  return ASSIGNMENT[assignment];
}

export function assignmentLegend(): readonly {
  readonly assignment: DayAssignment;
  readonly label: string;
}[] {
  return (Object.values(DayAssignment) as DayAssignment[]).map((assignment) => ({
    assignment,
    label: ASSIGNMENT[assignment].label,
  }));
}
