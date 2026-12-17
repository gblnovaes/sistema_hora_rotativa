import { hasSchedulePolicy, isKnownUnit, policyOf } from '@domain/scheduling/Unit';
import type { WeekDay } from '@domain/scheduling/WeekDay';
import { unitName } from '@presentation/schedule/scheduleLabels';

/** Nome da unidade no catálogo. Sem cadastro, cai no nome fixo da escala. */
export function labelOf(
  id: string,
  catalog: readonly { readonly id: string; readonly name: string }[],
): string {
  return catalog.find((unit) => unit.id === id)?.name ?? unitName(id);
}

/** Folgas da unidade, no mesmo texto da tela de colaboradores. */
export function restSummary(unitId: string): string {
  if (!isKnownUnit(unitId) || !hasSchedulePolicy(unitId)) {
    return 'Regra ainda não definida';
  }
  const policy = policyOf(unitId);
  const fixed = policy.fixedRestDays.length === 2 ? 'Sáb + Dom' : 'Dom';
  return policy.rotatingRestCount > 0 ? `${fixed} + Folga` : `${fixed} fixas`;
}

/** Pedaços do resumo, um chip por folga fixa e, quando houver, a folga móvel da unidade. */
export function restChips(unitId: string): readonly string[] {
  const summary = restSummary(unitId);
  if (summary === 'Regra ainda não definida') {
    return [summary];
  }
  return summary.replace(/ fixas$/, '').split(' + ');
}

/** O dia entra no filtro quando é folga fixa da unidade. A folga móvel ainda não tem dia. */
export function restsOn(unitId: string, day: WeekDay): boolean {
  if (!isKnownUnit(unitId) || !hasSchedulePolicy(unitId)) {
    return false;
  }
  return policyOf(unitId).fixedRestDays.includes(day);
}
