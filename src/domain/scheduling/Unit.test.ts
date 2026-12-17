import { describe, expect, it } from 'vitest';
import {
  hasSchedulePolicy,
  policyOf,
  REST_DAYS_PER_WEEK,
  scheduledUnits,
  Unit,
  UNIT_POLICIES,
} from './Unit';
import { WeekDay } from './WeekDay';

describe('UnitPolicy', () => {
  it('ADMINISTRATIVO folga sábado e domingo, sem folga rotativa', () => {
    const policy = policyOf(Unit.Administrativo);
    expect(policy.fixedRestDays).toEqual([WeekDay.Saturday, WeekDay.Sunday]);
    expect(policy.rotatingRestCount).toBe(0);
    expect(policy.rotatingRestCandidates).toEqual([]);
  });

  it('MOOCA folga domingo e tem 1 folga rotativa de segunda a sábado', () => {
    const policy = policyOf(Unit.Mooca);
    expect(policy.fixedRestDays).toEqual([WeekDay.Sunday]);
    expect(policy.rotatingRestCount).toBe(1);
    expect(policy.rotatingRestCandidates).not.toContain(WeekDay.Sunday);
    expect(policy.rotatingRestCandidates).toHaveLength(6);
  });

  it('toda política soma exatamente 2 folgas por semana (R1)', () => {
    for (const policy of Object.values(UNIT_POLICIES)) {
      if (policy === undefined) {
        continue;
      }
      expect(policy.fixedRestDays.length + policy.rotatingRestCount).toBe(REST_DAYS_PER_WEEK);
    }
  });

  it('nenhuma unidade com regra trabalha no domingo (R4)', () => {
    for (const policy of Object.values(UNIT_POLICIES)) {
      if (policy === undefined) {
        continue;
      }
      expect(policy.fixedRestDays).toContain(WeekDay.Sunday);
    }
  });

  it('Loja 485 e Loja 680 seguem a Mooca: domingo fixo e 1 folga rotativa', () => {
    for (const unit of [Unit.Loja485, Unit.Loja680]) {
      const policy = policyOf(unit);
      expect(policy.fixedRestDays).toEqual(policyOf(Unit.Mooca).fixedRestDays);
      expect(policy.rotatingRestCount).toBe(policyOf(Unit.Mooca).rotatingRestCount);
      expect(policy.rotatingRestCandidates).toEqual(policyOf(Unit.Mooca).rotatingRestCandidates);
    }
    expect(scheduledUnits()).toEqual([Unit.Administrativo, Unit.Mooca, Unit.Loja485, Unit.Loja680]);
    expect(hasSchedulePolicy(Unit.Loja485)).toBe(true);
    expect(hasSchedulePolicy(Unit.Loja680)).toBe(true);
  });
});
