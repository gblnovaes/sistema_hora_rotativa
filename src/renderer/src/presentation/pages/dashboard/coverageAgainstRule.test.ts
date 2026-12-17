import { describe, expect, it } from 'vitest';
import { DayAssignment } from '@domain/scheduling/DayAssignment';
import { Unit } from '@domain/scheduling/Unit';
import { WEEK_DAYS, WeekDay } from '@domain/scheduling/WeekDay';
import {
  DEFAULT_COVERAGE_SETTINGS,
  type CoverageSettings,
} from '@presentation/rules/coverageSettings';
import type { ScheduleRow } from '@presentation/schedule/scheduleGateway';
import { coverageAgainstRule } from './coverageAgainstRule';

function row(registration: string, unit: Unit, rests: readonly WeekDay[]): ScheduleRow {
  return {
    registration,
    name: registration,
    unit,
    days: WEEK_DAYS.map((day) => ({
      day,
      assignment: rests.includes(day) ? DayAssignment.FixedRest : DayAssignment.Work,
    })),
  };
}

function settings(mooca: number, administrativo = 1): CoverageSettings {
  return {
    minimumByUnit: {
      ...DEFAULT_COVERAGE_SETTINGS.minimumByUnit,
      [Unit.Administrativo]: administrativo,
      [Unit.Mooca]: mooca,
    },
  };
}

describe('coverageAgainstRule', () => {
  const rows = [
    row('1', Unit.Administrativo, [WeekDay.Saturday, WeekDay.Sunday]),
    row('2', Unit.Mooca, [WeekDay.Monday, WeekDay.Sunday]),
    row('3', Unit.Mooca, [WeekDay.Saturday, WeekDay.Sunday]),
  ];

  it('mede a semana contra o piso e deixa o sábado do Administrativo de fora', () => {
    const snapshot = coverageAgainstRule({
      rows,
      settings: settings(1),
      unitId: null,
      today: WeekDay.Wednesday,
    });

    expect(snapshot.rings.map((ring) => ring.percent)).toEqual([100, 150, 150, 150, 150, 100]);
    expect(snapshot.bars.map((bar) => bar.working)).toEqual([2, 3, 3, 3, 3, 1]);
    expect(snapshot.bars.find((bar) => bar.highlight)?.day).toBe('Qua');
    expect(snapshot.kpi).toEqual({
      label: 'Cobertura mínima',
      value: 'OK',
      hint: 'Todos os dias atendidos',
    });
  });

  it('mostra o dia que ficou abaixo do piso da unidade escolhida', () => {
    const snapshot = coverageAgainstRule({
      rows,
      settings: settings(2),
      unitId: Unit.Mooca,
      today: WeekDay.Monday,
    });

    expect(snapshot.rings[0]).toEqual({ label: 'Segunda', percent: 50 });
    expect(snapshot.rings[5]).toEqual({ label: 'Sábado', percent: 50 });
    expect(snapshot.kpi).toEqual({
      label: 'Cobertura mínima',
      value: 'Abaixo',
      hint: '2 dias abaixo do piso',
    });
  });

  it('aponta o único dia em que a equipe ficou abaixo do piso', () => {
    const snapshot = coverageAgainstRule({
      rows: [
        row('2', Unit.Mooca, [WeekDay.Monday, WeekDay.Sunday]),
        row('3', Unit.Mooca, [WeekDay.Sunday]),
      ],
      settings: settings(2),
      unitId: Unit.Mooca,
      today: WeekDay.Tuesday,
    });

    expect(snapshot.kpi).toEqual({
      label: 'Cobertura mínima',
      value: 'Abaixo',
      hint: 'Seg 1 de 2',
    });
  });

  it('acusa a unidade que ficou abaixo mesmo quando a soma do dia passa do piso', () => {
    const mooca = Array.from({ length: 20 }, (_, index) =>
      row(String(index + 2), Unit.Mooca, [WeekDay.Sunday]),
    );
    const snapshot = coverageAgainstRule({
      rows: [row('1', Unit.Administrativo, WEEK_DAYS), ...mooca],
      settings: settings(1),
      unitId: null,
      today: WeekDay.Monday,
    });

    expect(snapshot.rings[0]?.percent).toBe(1000);
    expect(snapshot.kpi).toEqual({
      label: 'Cobertura mínima',
      value: 'Abaixo',
      hint: '5 dias abaixo do piso',
    });
    expect(snapshot.days[0]?.shortfalls).toEqual([
      { unit: 'Administrativo', working: 0, minimum: 1 },
    ]);
    expect(snapshot.days[5]?.met).toBe(true);
  });

  it('não cobra piso no sábado do Administrativo', () => {
    const snapshot = coverageAgainstRule({
      rows: [row('1', Unit.Administrativo, [WeekDay.Saturday, WeekDay.Sunday])],
      settings: settings(1),
      unitId: Unit.Administrativo,
      today: WeekDay.Saturday,
    });

    expect(snapshot.rings[5]).toEqual({ label: 'Sábado', percent: 100 });
    expect(snapshot.days[5]?.met).toBe(true);
    expect(snapshot.bars.find((bar) => bar.highlight)?.day).toBe('Sáb');
  });

  it('aplica o piso da unidade escolhida mesmo quando ela não tem ninguém na semana', () => {
    const snapshot = coverageAgainstRule({
      rows: [],
      settings: settings(1),
      unitId: Unit.Mooca,
      today: WeekDay.Monday,
    });

    expect(snapshot.rings[0]).toEqual({ label: 'Segunda', percent: 0 });
    expect(snapshot.kpi.value).toBe('Abaixo');
  });

  it('trata piso zero como regra atendida', () => {
    const snapshot = coverageAgainstRule({
      rows: [row('1', Unit.Mooca, [WeekDay.Sunday])],
      settings: settings(0, 0),
      unitId: Unit.Mooca,
      today: WeekDay.Sunday,
    });

    expect(snapshot.rings.every((ring) => ring.percent === 100)).toBe(true);
    expect(snapshot.bars.every((bar) => bar.highlight === false)).toBe(true);
    expect(snapshot.kpi.value).toBe('OK');
  });

  it('não inventa cobertura quando ainda não há escala', () => {
    const snapshot = coverageAgainstRule({
      rows: null,
      settings: settings(1),
      unitId: null,
      today: WeekDay.Friday,
    });

    expect(snapshot.rings.every((ring) => ring.percent === 0)).toBe(true);
    expect(snapshot.bars.every((bar) => bar.working === 0)).toBe(true);
    expect(snapshot.kpi).toEqual({
      label: 'Cobertura mínima',
      value: '—',
      hint: 'Gere a escala desta semana',
    });
  });
});
