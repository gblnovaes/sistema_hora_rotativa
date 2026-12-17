/**
 * O que um colaborador faz em um dia da semana.
 * - `Work`: dia de trabalho.
 * - `FixedRest`: folga fixa definida pela política da unidade (ex.: domingo).
 * - `RotatingRest`: folga rotativa, escolhida pelo escalonador a cada semana.
 * - `Rest`: folga vinda da planilha quando a unidade ainda não distingue fixa de rotativa.
 * - `Vacation`: férias, como na planilha. Não conta como folga.
 * - `Inss`: afastamento por INSS, como na planilha. Não conta como folga.
 */
export const DayAssignment = {
  Work: 'WORK',
  FixedRest: 'FIXED_REST',
  RotatingRest: 'ROTATING_REST',
  Rest: 'REST',
  Vacation: 'VACATION',
  Inss: 'INSS',
} as const;

export type DayAssignment = (typeof DayAssignment)[keyof typeof DayAssignment];

/** Verdadeiro para folga (fixa, rotativa ou a folga genérica da planilha). Férias e INSS ficam de fora. */
export function isRest(assignment: DayAssignment): boolean {
  return (
    assignment === DayAssignment.FixedRest ||
    assignment === DayAssignment.RotatingRest ||
    assignment === DayAssignment.Rest
  );
}
