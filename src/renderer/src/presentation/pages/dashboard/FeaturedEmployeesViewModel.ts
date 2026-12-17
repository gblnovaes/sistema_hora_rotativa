import { createStore, type StoreApi } from 'zustand/vanilla';
import type { WeekDay } from '@domain/scheduling/WeekDay';
import type { EmployeeDirectory, EmployeeRecord } from '@presentation/employees/employeeDirectory';
import type { FileSaver } from '@presentation/spreadsheet/fileSaver';
import type { UnitCatalog, UnitRecord } from '@presentation/units/unitCatalog';
import {
  featuredEmployeesCsv,
  projectFeaturedEmployees,
  type FeaturedEmployeeRow,
  type FeaturedQuery,
  type UnitFilterOption,
} from './featuredEmployees';

export interface FeaturedEmployeesState {
  readonly loading: boolean;
  readonly error: string | null;
  readonly text: string;
  readonly unitId: string | null;
  readonly restDay: WeekDay | null;
  readonly sort: 'asc' | 'desc';
  readonly page: number;
  readonly pageRows: readonly FeaturedEmployeeRow[];
  readonly total: number;
  readonly pageCount: number;
  readonly from: number;
  readonly to: number;
  readonly unitOptions: readonly UnitFilterOption[];
  readonly allCount: number;
  readonly matchingUnits: number;
}

/**
 * ViewModel da lista "Colaboradores em destaque". Lê o cadastro e o catálogo
 * de unidades. Não conhece React, localStorage nem o mock do dashboard.
 */
export class FeaturedEmployeesViewModel {
  readonly store: StoreApi<FeaturedEmployeesState>;
  private records: readonly EmployeeRecord[] = [];
  private catalog: readonly UnitRecord[] = [];
  private loaded = false;
  private text = '';
  private unitId: string | null = null;
  private restDay: WeekDay | null = null;
  private sort: 'asc' | 'desc' = 'asc';
  private page = 0;

  constructor(
    private readonly directory: EmployeeDirectory,
    private readonly units: UnitCatalog,
    private readonly files: FileSaver,
  ) {
    this.store = createStore<FeaturedEmployeesState>()(() => ({
      loading: true,
      error: null,
      text: '',
      unitId: null,
      restDay: null,
      sort: 'asc',
      page: 0,
      pageRows: [],
      total: 0,
      pageCount: 1,
      from: 0,
      to: 0,
      unitOptions: [],
      allCount: 0,
      matchingUnits: 0,
    }));
  }

  async load(): Promise<void> {
    this.store.setState({ loading: true, error: null });
    try {
      const [records, catalog] = await Promise.all([this.directory.list(), this.units.list()]);
      this.records = records;
      this.catalog = catalog;
      this.loaded = true;
      this.publish();
    } catch (error) {
      this.store.setState({
        loading: false,
        error:
          error instanceof Error ? error.message : 'Não foi possível carregar os colaboradores.',
      });
    }
  }

  setText(text: string): void {
    this.text = text;
    this.page = 0;
    this.publish();
  }

  /** Ignora quando a unidade não mudou, para o menu do topo não resetar a página. */
  setUnit(unitId: string | null): void {
    if (this.unitId === unitId) {
      return;
    }
    this.unitId = unitId;
    this.page = 0;
    this.publish();
  }

  setRestDay(restDay: WeekDay | null): void {
    this.restDay = restDay;
    this.page = 0;
    this.publish();
  }

  setSort(sort: 'asc' | 'desc'): void {
    this.sort = sort;
    this.page = 0;
    this.publish();
  }

  setPage(page: number): void {
    this.page = page;
    this.publish();
  }

  clearFilters(): void {
    this.text = '';
    this.unitId = null;
    this.restDay = null;
    this.sort = 'asc';
    this.page = 0;
    this.publish();
  }

  /** Exporta quem passou nos filtros, em todas as páginas. */
  exportCsv(): void {
    const rows = this.loaded
      ? projectFeaturedEmployees(this.records, this.catalog, this.query()).filtered
      : [];
    this.files.save('colaboradores-em-destaque.csv', featuredEmployeesCsv(rows), 'text/csv');
  }

  private query(): FeaturedQuery {
    return {
      text: this.text,
      unitId: this.unitId,
      restDay: this.restDay,
      sort: this.sort,
      page: this.page,
    };
  }

  private publish(): void {
    if (!this.loaded) {
      return;
    }
    const projected = projectFeaturedEmployees(this.records, this.catalog, this.query());
    this.page = projected.page;
    this.store.setState({
      loading: false,
      error: null,
      text: this.text,
      unitId: this.unitId,
      restDay: this.restDay,
      sort: this.sort,
      page: projected.page,
      pageRows: projected.pageRows,
      total: projected.total,
      pageCount: projected.pageCount,
      from: projected.from,
      to: projected.to,
      unitOptions: projected.unitOptions,
      allCount: projected.allCount,
      matchingUnits: projected.matchingUnits,
    });
  }
}
