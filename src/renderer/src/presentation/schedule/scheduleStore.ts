import type { DayAssignment } from '@domain/scheduling/DayAssignment';
import type { Unit } from '@domain/scheduling/Unit';
import type { WeekDay } from '@domain/scheduling/WeekDay';

/** Uma semana salva: a segunda-feira e a folga rotativa de cada colaborador (`null` = sem rotativa). */
export interface SavedWeek {
  readonly startDate: string;
  readonly rests: Readonly<Record<string, WeekDay | null>>;
  /** Ordem das colunas quando a semana veio da planilha. */
  readonly dayOrder?: readonly WeekDay[];
  /** Dia a dia, quando a semana foi importada e não deve ser reconstruída pela regra. */
  readonly assignments?: Readonly<
    Record<string, Readonly<Partial<Record<WeekDay, DayAssignment>>>>
  >;
}

/** Colaborador como estava quando a escala foi salva. */
export interface SavedEmployee {
  readonly registration: string;
  readonly name: string;
  readonly unit: Unit;
}

/** Escala salva: a equipe da época e todas as semanas planejadas, com as trocas manuais. */
export interface SavedSchedule {
  /** Momento do último salvamento, ISO 8601. */
  readonly savedAt: string;
  readonly employees: readonly SavedEmployee[];
  readonly weeks: readonly SavedWeek[];
  /** Ausente na escala gerada. `imported` guarda os dias da planilha, sem o escalonador. */
  readonly source?: 'imported';
}

/** Porta onde a escala fica guardada entre as aberturas do app. */
export interface ScheduleStore {
  load(): Promise<SavedSchedule | null>;
  save(schedule: SavedSchedule): Promise<void>;
}
