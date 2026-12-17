import { DayAssignment } from '@domain/scheduling/DayAssignment';
import { hasSchedulePolicy, isKnownUnit, policyOf, type Unit } from '@domain/scheduling/Unit';
import { WeekDay } from '@domain/scheduling/WeekDay';
import type { CoverageSettings } from '@presentation/rules/coverageSettings';
import type { ScheduleRow } from '@presentation/schedule/scheduleGateway';
import { DAY_LABEL, unitName } from '@presentation/schedule/scheduleLabels';
import type { CoverageBar, CoverageRing, KpiTile } from './dashboardViewData';

/** Dias do card. Domingo é folga em todas as unidades e não entra na comparação. */
const COVERAGE_DAYS: readonly WeekDay[] = [
  WeekDay.Monday,
  WeekDay.Tuesday,
  WeekDay.Wednesday,
  WeekDay.Thursday,
  WeekDay.Friday,
  WeekDay.Saturday,
];

const RING_LABEL: Record<WeekDay, string> = {
  [WeekDay.Monday]: 'Segunda',
  [WeekDay.Tuesday]: 'Terça',
  [WeekDay.Wednesday]: 'Quarta',
  [WeekDay.Thursday]: 'Quinta',
  [WeekDay.Friday]: 'Sexta',
  [WeekDay.Saturday]: 'Sábado',
  [WeekDay.Sunday]: 'Domingo',
};

export interface UnitShortfall {
  readonly unit: string;
  readonly working: number;
  readonly minimum: number;
}

export interface DayCoverage {
  readonly day: WeekDay;
  readonly bar: string;
  readonly ring: string;
  readonly working: number;
  readonly minimum: number;
  readonly percent: number;
  /** Falso quando alguma unidade do recorte, nesse dia de trabalho, fica abaixo do próprio piso. */
  readonly met: boolean;
  readonly shortfalls: readonly UnitShortfall[];
}

export interface CoverageSnapshot {
  readonly bars: readonly CoverageBar[];
  readonly rings: readonly CoverageRing[];
  readonly kpi: KpiTile;
  readonly days: readonly DayCoverage[];
}

/**
 * Compara quem está trabalhando na semana aberta com o piso salvo.
 * O piso de uma unidade só vale nos dias em que ela trabalha: sábado do
 * Administrativo, por exemplo, é folga fixa e não entra na conta.
 * Sem escala, os anéis ficam em zero e o card pede para gerar a semana.
 */
export function coverageAgainstRule(input: {
  readonly rows: readonly ScheduleRow[] | null;
  readonly settings: CoverageSettings;
  readonly unitId: string | null;
  readonly today: WeekDay;
}): CoverageSnapshot {
  const measured = input.rows !== null;
  const rows = rowsInScope(input.rows ?? [], input.unitId);
  const unitIds = unitIdsFor(rows, input.unitId);
  const days = COVERAGE_DAYS.map((day) =>
    dayCoverage(day, rows, unitIds, input.settings, measured),
  );
  return {
    days,
    bars: days.map((day) => ({
      day: day.bar,
      working: day.working,
      highlight: day.day === input.today,
    })),
    rings: days.map((day) => ({ label: day.ring, percent: day.percent })),
    kpi: coverageKpi(days, measured),
  };
}

export function weekDayOf(date: Date): WeekDay {
  const days: readonly WeekDay[] = [
    WeekDay.Sunday,
    WeekDay.Monday,
    WeekDay.Tuesday,
    WeekDay.Wednesday,
    WeekDay.Thursday,
    WeekDay.Friday,
    WeekDay.Saturday,
  ];
  return days[date.getDay()] ?? WeekDay.Monday;
}

function rowsInScope(rows: readonly ScheduleRow[], unitId: string | null): readonly ScheduleRow[] {
  if (unitId === null) {
    return rows;
  }
  return rows.filter((row) => row.unit === unitId);
}

function unitIdsFor(rows: readonly ScheduleRow[], unitId: string | null): readonly string[] {
  if (unitId !== null) {
    return [unitId];
  }
  const ids: string[] = [];
  for (const row of rows) {
    if (!ids.includes(row.unit)) {
      ids.push(row.unit);
    }
  }
  return ids;
}

function dayCoverage(
  day: WeekDay,
  rows: readonly ScheduleRow[],
  unitIds: readonly string[],
  settings: CoverageSettings,
  measured: boolean,
): DayCoverage {
  const working = rows.filter((row) => assignmentOn(row, day) === DayAssignment.Work).length;
  const floors = measured ? floorsOn(day, unitIds, settings) : [];
  const minimum = floors.reduce((total, floor) => total + floor.minimum, 0);
  const shortfalls = floors.flatMap((floor) => {
    const onDuty = workingOn(rows, day, floor.unit);
    if (floor.minimum === 0 || onDuty >= floor.minimum) {
      return [];
    }
    return [{ unit: unitName(floor.unit), working: onDuty, minimum: floor.minimum }];
  });
  return {
    day,
    bar: DAY_LABEL[day],
    ring: RING_LABEL[day],
    working,
    minimum,
    percent: measured ? coveragePercent(working, minimum) : 0,
    met: shortfalls.length === 0,
    shortfalls,
  };
}

function assignmentOn(row: ScheduleRow, day: WeekDay): DayAssignment | undefined {
  return row.days.find((cell) => cell.day === day)?.assignment;
}

/** Piso de cada unidade do recorte que trabalha nesse dia. Folga fixa não exige gente. */
function floorsOn(
  day: WeekDay,
  unitIds: readonly string[],
  settings: CoverageSettings,
): readonly { readonly unit: Unit; readonly minimum: number }[] {
  const floors: { unit: Unit; minimum: number }[] = [];
  for (const unitId of unitIds) {
    if (!isKnownUnit(unitId) || !hasSchedulePolicy(unitId)) {
      continue;
    }
    if (policyOf(unitId).fixedRestDays.includes(day)) {
      continue;
    }
    floors.push({ unit: unitId, minimum: settings.minimumByUnit[unitId] ?? 0 });
  }
  return floors;
}

function workingOn(rows: readonly ScheduleRow[], day: WeekDay, unit: Unit): number {
  return rows.filter((row) => row.unit === unit && assignmentOn(row, day) === DayAssignment.Work)
    .length;
}

/** 100% quando o piso é zero: a regra não exige ninguém. Acima de 100% é folga sobre o piso. */
function coveragePercent(working: number, minimum: number): number {
  if (minimum <= 0) {
    return 100;
  }
  return Math.round((working / minimum) * 100);
}

function coverageKpi(days: readonly DayCoverage[], measured: boolean): KpiTile {
  if (!measured) {
    return {
      label: 'Cobertura mínima',
      value: '—',
      hint: 'Gere a escala desta semana',
    };
  }
  const short = days.filter((day) => !day.met);
  const first = short[0];
  if (first === undefined) {
    return {
      label: 'Cobertura mínima',
      value: 'OK',
      hint: 'Todos os dias atendidos',
    };
  }
  if (short.length === 1) {
    const only = first.shortfalls.length === 1 ? first.shortfalls[0] : undefined;
    const hidden = only !== undefined && first.working >= first.minimum;
    const hint = hidden
      ? `${first.bar} ${only.unit} ${only.working} de ${only.minimum}`
      : `${first.bar} ${first.working} de ${first.minimum}`;
    return {
      label: 'Cobertura mínima',
      value: 'Abaixo',
      hint,
    };
  }
  return {
    label: 'Cobertura mínima',
    value: 'Abaixo',
    hint: `${short.length} dias abaixo do piso`,
  };
}
