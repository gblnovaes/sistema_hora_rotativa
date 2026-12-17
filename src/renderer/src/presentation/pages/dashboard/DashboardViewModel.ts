import { createStore, type StoreApi } from 'zustand/vanilla';
import type { EmployeeDirectory, EmployeeRecord } from '@presentation/employees/employeeDirectory';
import {
  DEFAULT_COVERAGE_SETTINGS,
  type CoverageSettings,
  type CoverageSettingsStore,
} from '@presentation/rules/coverageSettings';
import type { ScheduleGateway, ScheduleRow } from '@presentation/schedule/scheduleGateway';
import type { UnitCatalog, UnitRecord } from '@presentation/units/unitCatalog';
import {
  collaboratorTile,
  headcountByUnit,
  headcountInScope,
  summaryWithHeadcount,
  unitsKpi,
  weeklyRestKpi,
  type UnitHeadcount,
} from './collaboratorCount';
import { coverageAgainstRule, weekDayOf } from './coverageAgainstRule';
import { projectFeaturedEmployees } from './featuredEmployees';
import { dashboardMock, type DashboardViewData, type KpiTile } from './dashboardViewData';

export interface DashboardState {
  readonly data: DashboardViewData | null;
  readonly loading: boolean;
}

/**
 * ViewModel do dashboard (MVVM). Encapsula um store vanilla do Zustand e os
 * comandos da tela. Não conhece React nem Electron.
 *
 * A quantidade de colaboradores sai do cadastro. Cobertura vs. mínimo sai da
 * escala desta semana e do piso salvo, quando essas portas são informadas.
 * O restante da tela ainda vem de `loadData`.
 */
export class DashboardViewModel {
  readonly store: StoreApi<DashboardState>;
  private records: readonly EmployeeRecord[] = [];
  private catalog: readonly UnitRecord[] = [];
  private base: DashboardViewData | null = null;
  private unitId: string | null = null;
  private unitLabel: string | null = null;
  private weekRows: readonly ScheduleRow[] | null = null;
  private coverageSettings: CoverageSettings = DEFAULT_COVERAGE_SETTINGS;

  constructor(
    private readonly employees: EmployeeDirectory,
    private readonly units: UnitCatalog,
    private readonly loadData: () => DashboardViewData = () => dashboardMock,
    private readonly coverage: CoverageSettingsStore | undefined = undefined,
    private readonly schedule: Pick<ScheduleGateway, 'load'> | undefined = undefined,
    private readonly today: () => Date = () => new Date(),
  ) {
    this.store = createStore<DashboardState>()(() => ({ data: null, loading: true }));
  }

  async initialize(): Promise<void> {
    const [records, catalog, settings, generated] = await Promise.all([
      this.employees.list(),
      this.units.list(),
      this.coverage?.load().catch(() => DEFAULT_COVERAGE_SETTINGS) ??
        Promise.resolve(DEFAULT_COVERAGE_SETTINGS),
      this.schedule?.load(1).catch(() => null) ?? Promise.resolve(null),
    ]);
    this.records = records;
    this.catalog = catalog;
    this.coverageSettings = settings;
    this.weekRows = generated?.weeks[0]?.rows ?? null;
    this.base = this.loadData();
    this.publish();
  }

  /** `unitId` nulo mostra todas as lojas. O nome vem do menu do topo. */
  setUnit(unitId: string | null, unitLabel: string | null): void {
    this.unitId = unitId;
    this.unitLabel = unitId === null ? null : unitLabel;
    this.publish();
  }

  private publish(): void {
    if (this.base === null) {
      return;
    }
    const scoped = headcountInScope(headcountByUnit(this.records, this.catalog), {
      unitId: this.unitId,
      unitLabel: this.unitLabel,
    });
    const place = scoped.focused ? (scoped.rows[0]?.label ?? null) : null;
    const coverage =
      this.schedule === undefined
        ? null
        : coverageAgainstRule({
            rows: this.weekRows,
            settings: this.coverageSettings,
            unitId: this.unitId,
            today: weekDayOf(this.today()),
          });
    this.store.setState({
      loading: false,
      data: {
        ...this.base,
        summary: summaryWithHeadcount(this.base.summary, scoped.total, scoped.rows.length, place),
        kpis: this.base.kpis.map((tile) => this.kpi(tile, scoped, coverage?.kpi)),
        coverageByDay: coverage?.bars ?? this.base.coverageByDay,
        coverageRings: coverage?.rings ?? this.base.coverageRings,
        employees: projectFeaturedEmployees(this.records, this.catalog, {
          text: '',
          unitId: this.unitId,
          restDay: null,
          sort: 'asc',
          page: 0,
          pageSize: 4,
        }).pageRows.map((row) => ({
          registration: row.registration,
          name: row.name,
          unit: row.unitLabel,
          restDays: row.restSummary,
        })),
      },
    });
  }

  private kpi(
    tile: KpiTile,
    scoped: { total: number; rows: readonly UnitHeadcount[]; focused: boolean },
    coverage: KpiTile | undefined,
  ): KpiTile {
    if (tile.label === 'Colaboradores') {
      return collaboratorTile(scoped.total, scoped.rows, scoped.focused);
    }
    if (tile.label === 'Unidades') {
      return unitsKpi(scoped.rows, scoped.focused);
    }
    if (tile.label === 'Folgas na semana') {
      return weeklyRestKpi(scoped.total);
    }
    if (tile.label === 'Cobertura mínima' && coverage !== undefined) {
      return coverage;
    }
    return tile;
  }
}
