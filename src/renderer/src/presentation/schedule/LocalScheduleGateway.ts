import { PlanSchedule, type PlannedWeek } from '@application/scheduling/PlanSchedule';
import { SwapRotatingRest } from '@application/scheduling/SwapRotatingRest';
import { fromIsoDate, weekStarts, weeksBetween } from '@domain/scheduling/CalendarWeek';
import { CoveragePolicy } from '@domain/scheduling/CoveragePolicy';
import { Employee } from '@domain/scheduling/Employee';
import { EmployeeWeek } from '@domain/scheduling/EmployeeWeek';
import { hasSchedulePolicy, isKnownUnit, type Unit } from '@domain/scheduling/Unit';
import { FairRotationScheduler } from '@domain/scheduling/FairRotationScheduler';
import { defaultScheduleRules, ScheduleValidator } from '@domain/scheduling/ScheduleValidator';
import { WEEK_DAYS, type WeekDay } from '@domain/scheduling/WeekDay';
import {
  departmentOf,
  EMPTY_DEPARTMENT,
  type EmployeeDirectory,
} from '@presentation/employees/employeeDirectory';
import type { CoverageSettingsStore } from '@presentation/rules/coverageSettings';
import type {
  GeneratedSchedule,
  ImportedWeekInput,
  ScheduleGateway,
  ScheduleRow,
} from './scheduleGateway';
import { unitName } from './scheduleLabels';
import type { SavedEmployee, SavedSchedule, SavedWeek, ScheduleStore } from './scheduleStore';

/** Plano completo em memória: todas as semanas salvas, inclusive as que já passaram. */
interface Session {
  readonly plan: readonly PlannedWeek[];
  /** Segunda-feira de cada semana de `plan`, ou o início do período importado. */
  readonly starts: readonly string[];
  readonly employees: readonly SavedEmployee[];
  readonly savedAt: string;
  /** Semana lida da planilha: não estende, não revalida e não move folga. */
  readonly imported: boolean;
  readonly dayOrders: readonly (readonly WeekDay[])[];
}

const IMPORTED_NOTICE =
  'Esta semana veio da planilha e não pode ser editada aqui. Gerar novamente substitui estes dias.';

/**
 * Planeja o período a partir do cadastro local e guarda a escala numa `ScheduleStore`.
 *
 * O histórico começa vazio na semana atual e avança semana a semana. Quando há um
 * `CoverageSettingsStore`, o piso salvo na tela de regras vira restrição rígida.
 * Toda alteração (gerar, trocar uma folga, estender o período) é salva na hora.
 */
export class LocalScheduleGateway implements ScheduleGateway {
  private readonly planner: PlanSchedule;
  private readonly validator = new ScheduleValidator(defaultScheduleRules());
  private session: Session | null = null;
  /** Quantas semanas a tela está mostrando (o horizonte pedido por último). */
  private weekCount = 0;

  constructor(
    private readonly directory: EmployeeDirectory,
    private readonly coverageSettings: CoverageSettingsStore | undefined,
    private readonly store: ScheduleStore,
    private readonly today: () => Date = () => new Date(),
  ) {
    this.planner = new PlanSchedule({
      scheduler: new FairRotationScheduler(),
      validator: this.validator,
      swap: new SwapRotatingRest({ validator: this.validator }),
    });
  }

  async load(weekCount: number): Promise<GeneratedSchedule | null> {
    const saved = await this.store.load();
    const restored = saved === null ? null : this.restore(saved);
    if (restored === null) {
      return null;
    }
    this.session = restored;
    this.weekCount = weekCount;
    if (restored.imported) {
      return this.present();
    }

    // O tempo passou desde o último salvamento: acrescenta as semanas que faltam.
    const needed = this.offset(restored) + weekCount;
    if (restored.plan.length < needed) {
      const coverage = await this.coverage();
      const plan = this.planner.extendPlan({
        plan: restored.plan,
        weekCount: needed,
        ...(coverage === undefined ? {} : { coverage }),
      });
      // Estender não é uma edição: o horário de "salvo em" não muda.
      await this.persist(
        {
          ...restored,
          plan,
          starts: weekStarts(fromIsoDate(restored.starts[0] ?? ''), plan.length),
        },
        restored.savedAt,
      );
    }
    return this.present();
  }

  async generate(weekCount: number): Promise<GeneratedSchedule> {
    const records = await this.directory.list();
    const schedulable = records.filter(
      (record): record is typeof record & { readonly unit: Unit } =>
        isKnownUnit(record.unit) && hasSchedulePolicy(record.unit),
    );
    if (schedulable.length === 0 && records.length > 0) {
      throw new Error(
        omittedNotice(records) ?? 'Não há colaboradores com regra de folga para gerar a escala.',
      );
    }
    const employees = schedulable.map((record) => Employee.create(record));
    const coverage = await this.coverage();
    const plan = this.planner.generate({
      employees,
      weekCount,
      ...(coverage === undefined ? {} : { coverage }),
    });
    this.weekCount = weekCount;
    await this.persist({
      plan,
      starts: weekStarts(this.today(), weekCount),
      employees: employees.map(toSavedEmployee),
      savedAt: '',
      imported: false,
      dayOrders: [],
    });
    return this.present();
  }

  async importWeek(input: ImportedWeekInput): Promise<GeneratedSchedule> {
    const rows = input.rows.map((row) => ({
      employee: Employee.create({
        registration: row.registration,
        name: row.name,
        unit: row.unit,
      }),
      days: row.days,
    }));
    const plan: PlannedWeek[] = [
      {
        weeks: rows.map((row) => EmployeeWeek.fromAssignments(row.employee, row.days)),
        violations: [],
      },
    ];
    const employees = rows.map((row) => row.employee);
    await this.persist({
      plan,
      starts: [input.startDate],
      employees: employees.map(toSavedEmployee),
      savedAt: '',
      imported: true,
      dayOrders: [input.dayOrder],
    });
    return this.present();
  }

  async moveRotatingRest(
    weekIndex: number,
    registration: string,
    day: WeekDay,
  ): Promise<GeneratedSchedule> {
    const session = this.session;
    if (session === null) {
      throw new Error('Gere a escala antes de trocar uma folga');
    }
    if (session.imported) {
      throw new Error(
        'A escala importada não pode ter a folga movida. Gere a escala de novo para planejar.',
      );
    }
    const coverage = await this.coverage();
    const plan = this.planner.swap({
      plan: session.plan,
      weekIndex: this.offset(session) + weekIndex,
      registration,
      day,
      ...(coverage === undefined ? {} : { coverage }),
    });
    await this.persist({ ...session, plan });
    return this.present();
  }

  private async persist(
    session: Session,
    savedAt: string = this.today().toISOString(),
  ): Promise<void> {
    const saved: SavedSchedule = session.imported
      ? {
          savedAt,
          source: 'imported',
          employees: session.employees,
          weeks: session.plan.map((planned, index): SavedWeek => ({
            startDate: session.starts[index] ?? '',
            rests: {},
            dayOrder: session.dayOrders[index] ?? [...WEEK_DAYS],
            assignments: Object.fromEntries(
              planned.weeks.map((week) => [
                week.employee.registration,
                Object.fromEntries(WEEK_DAYS.map((day) => [day, week.assignmentOf(day)])),
              ]),
            ),
          })),
        }
      : {
          savedAt,
          employees: session.employees,
          weeks: session.plan.map((planned, index) => ({
            startDate: session.starts[index] ?? '',
            rests: Object.fromEntries(
              planned.weeks.map((week) => [
                week.employee.registration,
                week.rotatingRestDays[0] ?? null,
              ]),
            ),
          })),
        };
    await this.store.save(saved);
    this.session = { ...session, savedAt };
  }

  /** Reconstrói o plano salvo; um arquivo incoerente com as regras é descartado. */
  private restore(saved: SavedSchedule): Session | null {
    if (saved.source === 'imported') {
      return this.restoreImported(saved);
    }
    try {
      const employees = saved.employees.map((item) => Employee.create(item));
      const plan = saved.weeks.map((week): PlannedWeek => {
        const weeks = employees.map((employee) =>
          EmployeeWeek.create(employee, week.rests[employee.registration] ?? undefined),
        );
        return { weeks, violations: this.validator.validate(weeks) };
      });
      return {
        plan,
        starts: saved.weeks.map((week) => week.startDate),
        employees: saved.employees,
        savedAt: saved.savedAt,
        imported: false,
        dayOrders: [],
      };
    } catch {
      return null;
    }
  }

  /** Semana da planilha: os dias gravados vencem a política da unidade. */
  private restoreImported(saved: SavedSchedule): Session | null {
    try {
      const employees = saved.employees.map((item) => Employee.create(item));
      const plan = saved.weeks.map((week): PlannedWeek => ({
        weeks: employees.map((employee) => {
          const days = week.assignments?.[employee.registration];
          if (days === undefined) {
            throw new Error('atribuição ausente');
          }
          return EmployeeWeek.fromAssignments(employee, days);
        }),
        violations: [],
      }));
      return {
        plan,
        starts: saved.weeks.map((week) => week.startDate),
        employees: saved.employees,
        savedAt: saved.savedAt,
        imported: true,
        dayOrders: saved.weeks.map((week) => week.dayOrder ?? [...WEEK_DAYS]),
      };
    } catch {
      return null;
    }
  }

  /** Quantas semanas do plano já ficaram para trás em relação à semana atual. */
  private offset(session: Session): number {
    const current = weekStarts(this.today(), 1)[0] ?? '';
    return Math.max(0, weeksBetween(session.starts[0] ?? current, current));
  }

  private async coverage(): Promise<CoveragePolicy | undefined> {
    if (this.coverageSettings === undefined) {
      return undefined;
    }
    const settings = await this.coverageSettings.load();
    return CoveragePolicy.perUnit({ ...settings.minimumByUnit });
  }

  private async present(): Promise<GeneratedSchedule> {
    const session = this.session;
    if (session === null) {
      throw new Error('Não há escala aberta');
    }
    const offset = session.imported ? 0 : this.offset(session);
    const count = session.imported ? session.plan.length : this.weekCount;
    const records = await this.directory.list();
    const departmentByRegistration = new Map(
      records.map((record) => [record.registration, departmentOf(record)] as const),
    );
    const comparable = records.flatMap((record): SavedEmployee[] => {
      if (!isKnownUnit(record.unit)) {
        return [];
      }
      if (!session.imported && !hasSchedulePolicy(record.unit)) {
        return [];
      }
      return [{ registration: record.registration, name: record.name, unit: record.unit }];
    });
    return {
      weeks: session.plan.slice(offset, offset + count).map((planned, index) => {
        const order = session.dayOrders[offset + index] ?? WEEK_DAYS;
        return {
          index,
          startDate: session.starts[offset + index] ?? '',
          imported: session.imported,
          rows: planned.weeks
            .map((week): ScheduleRow => ({
              registration: week.employee.registration,
              name: week.employee.name,
              unit: week.employee.unit,
              department:
                departmentByRegistration.get(week.employee.registration) ?? EMPTY_DEPARTMENT,
              days: order.map((day) => ({ day, assignment: week.assignmentOf(day) })),
            }))
            .sort((a, b) =>
              a.registration.localeCompare(b.registration, undefined, { numeric: true }),
            ),
          violations: planned.violations.map((item) => `${item.employee}: ${item.message}`),
        };
      }),
      savedAt: session.savedAt,
      outdated: signature(session.employees) !== signature(comparable),
      imported: session.imported,
      notice: session.imported ? IMPORTED_NOTICE : omittedNotice(records),
    };
  }
}

function omittedNotice(records: readonly { readonly unit: string }[]): string | null {
  const labels = [
    ...new Set(
      records.filter((record) => !hasSchedulePolicy(record.unit)).map((record) => record.unit),
    ),
  ].map((unit) => unitName(unit));
  const first = labels[0];
  if (first === undefined) {
    return null;
  }
  if (labels.length === 1) {
    return `${first} ainda não tem regra de folga, então não entra na escala gerada.`;
  }
  const last = labels[labels.length - 1];
  return `${labels.slice(0, -1).join(', ')} e ${last} ainda não têm regra de folga, então não entram na escala gerada.`;
}

function toSavedEmployee(source: {
  readonly registration: string;
  readonly name: string;
  readonly unit: SavedEmployee['unit'];
}): SavedEmployee {
  return { registration: source.registration, name: source.name, unit: source.unit };
}

/** Identifica a equipe (matrícula, nome e unidade), ignorando a ordem. */
function signature(employees: readonly SavedEmployee[]): string {
  return employees
    .map((item) => `${item.registration}|${item.name}|${item.unit}`)
    .sort()
    .join('\n');
}
