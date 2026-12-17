import { createStore, type StoreApi } from 'zustand/vanilla';
import type { EmployeeMenuOption } from './employeeMenu';

export interface EmployeeSelectionState {
  /** Colaborador escolhido no menu do topo. `null` mostra a equipe inteira. */
  readonly employee: EmployeeMenuOption | null;
  /** Unidade escolhida no menu do topo. `null` mostra todas as unidades. */
  readonly unitId: string | null;
  /** Nome da unidade escolhida, para o aviso na escala. `null` junto com `unitId`. */
  readonly unitName: string | null;
}

export const employeeSelection: StoreApi<EmployeeSelectionState> =
  createStore<EmployeeSelectionState>()(() => ({
    employee: null,
    unitId: null,
    unitName: null,
  }));

export function selectEmployee(employee: EmployeeMenuOption | null): void {
  employeeSelection.setState({ employee });
}

/** `unitId` nulo volta a mostrar todas as unidades e descarta o nome. */
export function selectUnit(unitId: string | null, unitName: string | null): void {
  employeeSelection.setState({
    unitId,
    unitName: unitId === null ? null : unitName,
  });
}
