/** Recorte da escala pedido pelo menu do topo. `null` não restringe aquele eixo. */
export interface ScheduleScope {
  readonly unitId: string | null;
  readonly registration: string | null;
}

/**
 * Linhas da unidade escolhida e, se houver, do colaborador escolhido.
 * A unidade da linha é a que define a escala, a mesma da coluna Unidade.
 */
export function visibleScheduleRows<
  T extends { readonly registration: string; readonly unit: string },
>(rows: readonly T[], scope: ScheduleScope): T[] {
  return rows.filter((row) => {
    if (scope.unitId !== null && row.unit !== scope.unitId) {
      return false;
    }
    if (scope.registration !== null && row.registration !== scope.registration) {
      return false;
    }
    return true;
  });
}
