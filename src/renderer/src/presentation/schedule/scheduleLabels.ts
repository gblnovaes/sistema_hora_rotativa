import { DayAssignment } from '@domain/scheduling/DayAssignment';
import { WeekDay } from '@domain/scheduling/WeekDay';
import { isKnownUnit, Unit } from '@domain/scheduling/Unit';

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

const ASSIGNMENT_LABEL: Record<DayAssignment, string> = {
  [DayAssignment.Work]: 'Trabalho',
  [DayAssignment.FixedRest]: 'Fixa',
  [DayAssignment.RotatingRest]: 'Folga',
  [DayAssignment.Rest]: 'Folga',
  [DayAssignment.Vacation]: 'Férias',
  [DayAssignment.Inss]: 'INSS',
};

export type DomainKind = 'work' | 'restFixed' | 'restRotating' | 'vacation' | 'inss';

/** Folga genérica da planilha usa a cor da folga fixa. */
export function assignmentKind(assignment: DayAssignment): DomainKind {
  switch (assignment) {
    case DayAssignment.Work:
      return 'work';
    case DayAssignment.RotatingRest:
      return 'restRotating';
    case DayAssignment.Vacation:
      return 'vacation';
    case DayAssignment.Inss:
      return 'inss';
    case DayAssignment.FixedRest:
    case DayAssignment.Rest:
      return 'restFixed';
  }
}

export function assignmentMeta(assignment: DayAssignment): { readonly label: string } {
  return { label: ASSIGNMENT_LABEL[assignment] };
}

/** Texto curto da célula: carga do dia ou Folga (fixa ou móvel). Férias e INSS ficam com o nome. */
export function scheduleCellLabel(assignment: DayAssignment): string {
  const kind = assignmentKind(assignment);
  if (kind === 'work') {
    return '8h24';
  }
  if (kind === 'restFixed') {
    return 'Folga';
  }
  if (kind === 'restRotating') {
    return 'Folga';
  }
  return assignmentMeta(assignment).label;
}

export function assignmentLegend(): readonly {
  readonly assignment: DayAssignment;
  readonly label: string;
}[] {
  return (Object.values(DayAssignment) as DayAssignment[]).map((assignment) => ({
    assignment,
    label: ASSIGNMENT_LABEL[assignment],
  }));
}
