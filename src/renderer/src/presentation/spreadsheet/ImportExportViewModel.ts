import { createStore, type StoreApi } from 'zustand/vanilla';
import { isKnownUnit, type Unit } from '@domain/scheduling/Unit';
import type { DiagnosticsSink } from '@presentation/diagnostics/diagnosticsTypes';
import type { EmployeeDirectory } from '@presentation/employees/employeeDirectory';
import type { ScheduleGateway, ScheduleWeekView } from '@presentation/schedule/scheduleGateway';
import { weekRangeLabel } from '@presentation/schedule/weekLabels';
import type { FileContent, FileSaver } from './fileSaver';
import { readXlsxSheets } from './readWorkbook';
import {
  buildScheduleCsv,
  parseScheduleCsv,
  parseScheduleSheets,
  type ParsedSpreadsheet,
} from './scheduleCsv';
import { buildScheduleWorkbook, XLSX_MIME } from './writeWorkbook';
import {
  ALL_SCOPE,
  departmentsInSchedule,
  exportFileName,
  filterSchedule,
  unitsInSchedule,
  type ExportScope,
} from './exportScope';

/** Semanas oferecidas para exportar: a atual e as quatro seguintes (1 mês). */
export const EXPORT_WEEKS = 5;

export type ExportSelection = number | 'all';

export interface ImportExportState {
  readonly fileName: string | null;
  /** Resultado da leitura do arquivo escolhido; `null` antes de escolher um. */
  readonly preview: ParsedSpreadsheet | null;
  /** Unidade forçada para todos; `null` deduz pelas folgas da planilha. */
  readonly unit: Unit | null;
  /** A unidade veio do nome da aba e o seletor não se aplica. */
  readonly unitLocked: boolean;
  /** Semanas da escala salva; vazio quando ainda não há escala salva. */
  readonly weeks: readonly ScheduleWeekView[];
  /** Unidades que aparecem na escala salva, para o filtro da exportação. */
  readonly exportUnits: readonly string[];
  /** Departamentos dos colaboradores da escala salva, para o filtro da exportação. */
  readonly exportDepartments: readonly string[];
  /** O cadastro mudou depois de a escala ser salva. */
  readonly outdated: boolean;
  readonly message: string | null;
  readonly error: string | null;
}

/**
 * ViewModel de importar e exportar planilha (MVVM). Lê o CSV ou o Excel, mostra o que seria
 * importado e só grava no cadastro quando o usuário confirma. A exportação leva a
 * escala salva (com as trocas manuais) no padrão da planilha, em CSV ou Excel. Não conhece React nem o DOM.
 */
export class ImportExportViewModel {
  readonly store: StoreApi<ImportExportState>;
  private source: string | ArrayBuffer | null = null;

  constructor(
    private readonly directory: EmployeeDirectory,
    private readonly schedule: ScheduleGateway,
    private readonly saver: FileSaver,
    private readonly diagnostics?: DiagnosticsSink,
  ) {
    this.store = createStore<ImportExportState>()(() => ({
      fileName: null,
      preview: null,
      unit: null,
      unitLocked: false,
      weeks: [],
      exportUnits: [],
      exportDepartments: [],
      outdated: false,
      message: null,
      error: null,
    }));
  }

  previewImport(fileName: string, data: string | ArrayBuffer): void {
    this.source = data;
    const { unit } = this.store.getState();
    const preview = this.parse(unit);
    this.store.setState({
      fileName,
      preview,
      unitLocked: preview.unitLocked,
      message: null,
      error: null,
    });
  }

  setUnit(unit: Unit | null): void {
    this.store.setState({ unit });
    if (this.store.getState().preview !== null) {
      const preview = this.parse(unit);
      this.store.setState({ preview, unitLocked: preview.unitLocked });
    }
  }

  async confirmImport(): Promise<void> {
    const { preview } = this.store.getState();
    if (preview === null || preview.employees.length === 0) {
      this.store.setState({ error: 'Não há colaboradores válidos para importar.' });
      return;
    }
    const existing = new Set((await this.directory.list()).map((item) => item.registration));
    for (const record of preview.employees) {
      await this.directory.save(record);
    }
    const updated = preview.employees.filter((item) => existing.has(item.registration)).length;
    const added = preview.employees.length - updated;
    this.diagnostics?.increment('spreadsheet.imported', preview.employees.length);
    this.diagnostics?.record({
      level: 'info',
      message: 'planilha importada',
      context: { added, updated, ignored: preview.issues.length },
    });
    let savedWeek = false;
    if (preview.periodStart !== null && preview.dayOrder.length > 0) {
      const rows = preview.employees.flatMap((employee) => {
        const days = preview.daysByRegistration[employee.registration];
        if (days === undefined || !isKnownUnit(employee.unit)) {
          return [];
        }
        return [
          {
            registration: employee.registration,
            name: employee.name,
            unit: employee.unit,
            days,
          },
        ];
      });
      if (rows.length > 0) {
        await this.schedule.importWeek({
          startDate: preview.periodStart,
          dayOrder: preview.dayOrder,
          rows,
        });
        savedWeek = true;
      }
    }
    const weekNote =
      savedWeek && preview.periodStart !== null
        ? ` Semana de ${weekRangeLabel(preview.periodStart)} gravada.`
        : '';
    this.source = null;
    this.store.setState({
      preview: null,
      fileName: null,
      unitLocked: false,
      message: `Importação concluída: ${added} novo(s), ${updated} atualizado(s).${weekNote}`,
      error: null,
    });
    await this.loadWeeks();
  }

  /** Lê a escala salva (com as trocas manuais). Não gera nem altera nada. */
  async loadWeeks(): Promise<void> {
    try {
      const saved = await this.schedule.load(EXPORT_WEEKS);
      const weeks = saved?.weeks ?? [];
      const records = await this.directory.list();
      this.store.setState({
        weeks,
        exportUnits: unitsInSchedule(weeks),
        exportDepartments: departmentsInSchedule(weeks, records),
        outdated: saved?.outdated ?? false,
      });
    } catch (error) {
      this.store.setState({
        weeks: [],
        exportUnits: [],
        exportDepartments: [],
        outdated: false,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  async exportCsv(selection: ExportSelection, scope: ExportScope = ALL_SCOPE): Promise<void> {
    await this.exportFile(selection, scope, 'csv', 'text/csv', buildScheduleCsv);
  }

  /** Excel no mesmo padrão da importação: uma aba por unidade, editável e reimportável. */
  async exportXlsx(selection: ExportSelection, scope: ExportScope = ALL_SCOPE): Promise<void> {
    await this.exportFile(selection, scope, 'xlsx', XLSX_MIME, buildScheduleWorkbook);
  }

  private async exportFile(
    selection: ExportSelection,
    scope: ExportScope,
    extension: 'csv' | 'xlsx',
    mimeType: string,
    build: (weeks: readonly ScheduleWeekView[], shifts: ReadonlyMap<string, string>) => FileContent,
  ): Promise<void> {
    const { weeks } = this.store.getState();
    const chosen = selection === 'all' ? weeks : weeks.filter((week) => week.index === selection);
    const first = chosen[0];
    const last = chosen[chosen.length - 1];
    if (first === undefined || last === undefined || first.rows.length === 0) {
      this.store.setState({
        error:
          'Não há escala salva com colaboradores. Cadastre ou importe a equipe e abra a Escala semanal.',
        message: null,
      });
      return;
    }

    const records = await this.directory.list();
    const filtered = filterSchedule(chosen, records, scope);
    const filteredFirst = filtered[0];
    const filteredLast = filtered[filtered.length - 1];
    if (filteredFirst === undefined || filteredLast === undefined) {
      this.store.setState({
        error: 'Não há colaboradores nessa unidade ou departamento para o período escolhido.',
        message: null,
      });
      return;
    }

    const shifts = new Map(
      records.flatMap((record) =>
        record.shift === undefined ? [] : [[record.registration, record.shift] as const],
      ),
    );
    const name = exportFileName(filteredFirst.startDate, filteredLast.startDate, extension, scope);
    this.saver.save(name, build(filtered, shifts), mimeType);
    this.diagnostics?.increment('spreadsheet.exported');
    this.diagnostics?.record({
      level: 'info',
      message: 'escala exportada',
      context: {
        weeks: filtered.length,
        format: extension,
        ...(scope.unit === null ? {} : { unit: scope.unit }),
        ...(scope.department === null ? {} : { department: scope.department }),
      },
    });
    this.store.setState({ message: `Arquivo ${name} gerado.`, error: null });
  }

  private parse(unit: Unit | null): ParsedSpreadsheet {
    const options = unit === null ? {} : { unit };
    if (typeof this.source === 'string') {
      return parseScheduleCsv(this.source, options);
    }
    if (this.source instanceof ArrayBuffer) {
      return parseScheduleSheets(readXlsxSheets(this.source), options);
    }
    return parseScheduleCsv('', options);
  }
}
