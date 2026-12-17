import { addDays, fromIsoDate } from '@domain/scheduling/CalendarWeek';
import { DayAssignment, isRest } from '@domain/scheduling/DayAssignment';
import { Employee } from '@domain/scheduling/Employee';
import { hasSchedulePolicy, policyOf, Unit } from '@domain/scheduling/Unit';
import { WEEK_DAYS, WeekDay } from '@domain/scheduling/WeekDay';
import type { EmployeeRecord } from '@presentation/employees/employeeDirectory';
import type { ScheduleWeekView } from '@presentation/schedule/scheduleGateway';
import { CSV_BOM, formatCsvRow, parseCsv } from './csv';

const TITLE = 'ESCALA DE TRABALHO — JORNADA 5x2';
const REST = 'Folga';
const WORK = 'Trabalho';

function assignmentLabel(assignment: DayAssignment): string {
  if (assignment === DayAssignment.Vacation) {
    return 'Férias';
  }
  if (assignment === DayAssignment.Inss) {
    return 'INSS';
  }
  return isRest(assignment) ? REST : WORK;
}

const DAY_NAME: Record<WeekDay, string> = {
  [WeekDay.Monday]: 'Segunda',
  [WeekDay.Tuesday]: 'Terça',
  [WeekDay.Wednesday]: 'Quarta',
  [WeekDay.Thursday]: 'Quinta',
  [WeekDay.Friday]: 'Sexta',
  [WeekDay.Saturday]: 'Sábado',
  [WeekDay.Sunday]: 'Domingo',
};

const HEADER = [
  'Nº',
  'Colaborador',
  'Horário / Turno',
  ...WEEK_DAYS.map((day) => DAY_NAME[day]),
  'Total de folgas',
];
const COLUMNS = HEADER.length;

function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

// ─── Exportação ──────────────────────────────────────────────────────────────

function brDate(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}/${date.getFullYear()}`;
}

function padded(cells: readonly string[]): string[] {
  return [...cells, ...Array<string>(COLUMNS - cells.length).fill('')];
}

function employeeCells(
  row: ScheduleWeekView['rows'][number],
  shifts: ReadonlyMap<string, string>,
): string[] {
  const cells = WEEK_DAYS.map((day) => {
    const cell = row.days.find((item) => item.day === day);
    return cell === undefined ? WORK : assignmentLabel(cell.assignment);
  });
  const rests = cells.filter((cell) => cell === REST).length;
  return [row.registration, row.name, shifts.get(row.registration) ?? '', ...cells, String(rests)];
}

/** Uma semana no padrão da planilha: título, período, linha vazia, cabeçalho e colaboradores. */
export function weekRows(
  week: ScheduleWeekView,
  shifts: ReadonlyMap<string, string>,
  title: string,
): string[][] {
  const start = fromIsoDate(week.startDate);
  return [
    [title],
    [`Período de ${brDate(start)} a ${brDate(addDays(start, 6))}`],
    [],
    [...HEADER],
    ...week.rows.map((row) => employeeCells(row, shifts)),
  ];
}

function block(week: ScheduleWeekView, shifts: ReadonlyMap<string, string>): string[] {
  return weekRows(week, shifts, TITLE).map((cells) => formatCsvRow(padded(cells)));
}

/**
 * Gera o CSV no padrão da planilha base: título, período, linha em branco, cabeçalho
 * e uma linha por colaborador (Trabalho/Folga de segunda a domingo e o total de
 * folgas). Várias semanas viram blocos separados por uma linha vazia.
 */
export function buildScheduleCsv(
  weeks: readonly ScheduleWeekView[],
  shifts: ReadonlyMap<string, string> = new Map(),
): string {
  const blocks = weeks.map((week) => block(week, shifts).join('\r\n'));
  return `${CSV_BOM}${blocks.join('\r\n\r\n')}\r\n`;
}

// ─── Importação ──────────────────────────────────────────────────────────────

export interface ImportIssue {
  /** Linha do arquivo (1 = primeira). */
  readonly line: number;
  readonly message: string;
}

export interface ParsedSpreadsheet {
  readonly employees: readonly EmployeeRecord[];
  readonly issues: readonly ImportIssue[];
  /** Segunda data do "Período de …", em `AAAA-MM-DD`. `null` quando a planilha não informa. */
  readonly periodStart: string | null;
  /** Dias na ordem das colunas da primeira aba reconhecida. */
  readonly dayOrder: readonly WeekDay[];
  /** A unidade veio do nome da aba, então não se força uma unidade para o arquivo inteiro. */
  readonly unitLocked: boolean;
  readonly daysByRegistration: Readonly<Record<string, Readonly<Record<WeekDay, DayAssignment>>>>;
}

export interface ScheduleSheet {
  readonly name: string;
  readonly rows: readonly (readonly string[])[];
}

export interface ParseOptions {
  /** Força a unidade de todos; sem isso ela é deduzida das folgas da planilha. */
  readonly unit?: Unit;
}

interface Layout {
  readonly headerRow: number;
  readonly registration: number;
  readonly name: number;
  readonly shift: number | null;
  readonly days: ReadonlyMap<WeekDay, number>;
}

const DAY_BY_NAME = WEEK_DAYS.map((day) => [normalize(DAY_NAME[day]), day] as const);
const PERIOD = /per[ií]odo de\s+(\d{2})\/(\d{2})\/(\d{4})/i;

function dayOfHeader(cell: string): WeekDay | undefined {
  const name = normalize(cell);
  return DAY_BY_NAME.find(([label]) => name === label || name.startsWith(label))?.[1];
}

function findLayout(rows: readonly (readonly string[])[]): Layout | null {
  for (const [rowIndex, row] of rows.entries()) {
    const names = row.map(normalize);
    const name = names.findIndex((cell) => cell === 'colaborador' || cell === 'nome');
    if (name === -1) {
      continue;
    }
    const days = new Map<WeekDay, number>();
    row.forEach((cell, column) => {
      const day = dayOfHeader(cell);
      if (day !== undefined && !days.has(day)) {
        days.set(day, column);
      }
    });
    if (days.size !== WEEK_DAYS.length) {
      continue;
    }
    const registration = names.findIndex((cell) =>
      ['n', 'no', 'numero', 'matricula', 'nmatricula'].includes(cell),
    );
    const shift = names.findIndex((cell) => cell.startsWith('horario') || cell === 'turno');
    return {
      headerRow: rowIndex,
      registration: registration === -1 ? 0 : registration,
      name,
      shift: shift === -1 ? null : shift,
      days,
    };
  }
  return null;
}

type RawDay = 'work' | 'rest' | 'vacation' | 'inss';

function rawDay(text: string): RawDay | null {
  const name = normalize(text);
  if (name === 'folga') {
    return 'rest';
  }
  if (name === 'trabalho' || name === 'trabalha') {
    return 'work';
  }
  if (name === 'ferias') {
    return 'vacation';
  }
  if (name === 'inss') {
    return 'inss';
  }
  return null;
}

function inferUnit(restDays: readonly WeekDay[]): Unit | null {
  const weekend = restDays.includes(WeekDay.Saturday) && restDays.includes(WeekDay.Sunday);
  if (restDays.length === 2 && weekend) {
    return Unit.Administrativo;
  }
  if (restDays.length === 2 && restDays.includes(WeekDay.Sunday)) {
    return Unit.Mooca;
  }
  return null;
}

function unitFromSheet(name: string): Unit | null {
  const normalized = normalize(name);
  if (normalized.includes('administrativo')) {
    return Unit.Administrativo;
  }
  if (normalized.includes('mooca')) {
    return Unit.Mooca;
  }
  if (normalized.includes('loja485')) {
    return Unit.Loja485;
  }
  if (normalized.includes('loja680')) {
    return Unit.Loja680;
  }
  return null;
}

function clean(text: string): string {
  return text.trim().replace(/\s+/g, ' ');
}

function samePerson(a: string, b: string): boolean {
  return a.localeCompare(b, 'pt-BR', { sensitivity: 'accent' }) === 0;
}

function headerShift(layout: Layout, header: readonly string[]): string {
  const seen: string[] = [];
  for (const column of layout.days.values()) {
    const matches = header[column]?.match(/\d{1,2}:\d{2}h\s+as\s+\d{1,2}:\d{2}h/gi) ?? [];
    for (const match of matches) {
      const label = match.replace(/\s+/g, ' ');
      if (!seen.includes(label)) {
        seen.push(label);
      }
    }
  }
  return seen.join(' · ');
}

function dayOrderOf(layout: Layout): readonly WeekDay[] {
  return [...layout.days.entries()].sort((a, b) => a[1] - b[1]).map(([day]) => day);
}

function toAssignment(raw: RawDay, day: WeekDay, unit: Unit): DayAssignment {
  if (raw === 'work') {
    return DayAssignment.Work;
  }
  if (raw === 'vacation') {
    return DayAssignment.Vacation;
  }
  if (raw === 'inss') {
    return DayAssignment.Inss;
  }
  if (!hasSchedulePolicy(unit)) {
    return DayAssignment.Rest;
  }
  return policyOf(unit).fixedRestDays.includes(day)
    ? DayAssignment.FixedRest
    : DayAssignment.RotatingRest;
}

function periodIn(rows: readonly (readonly string[])[]): string | null {
  for (const row of rows) {
    for (const cell of row) {
      const match = PERIOD.exec(cell);
      const day = match?.[1];
      const month = match?.[2];
      const year = match?.[3];
      if (day !== undefined && month !== undefined && year !== undefined) {
        return `${year}-${month}-${day}`;
      }
    }
  }
  return null;
}

const HEADER_MISSING =
  'Cabeçalho não encontrado. Use as colunas Nº, Colaborador, Horário / Turno e os dias de Segunda a Domingo.';

function emptyParse(issues: readonly ImportIssue[]): ParsedSpreadsheet {
  return {
    employees: [],
    issues,
    periodStart: null,
    dayOrder: [],
    unitLocked: false,
    daysByRegistration: {},
  };
}

/**
 * Lê uma ou mais abas no padrão da escala 5x2.
 *
 * Aba com nome de unidade (Administrativo, Mooca, Loja 485, Loja 680) define a
 * unidade e ignora `options.unit`. Sem esse nome, a unidade sai das folgas ou de
 * `options.unit`. A primeira ocorrência de cada matrícula vale; outra pessoa com
 * o mesmo número vira `issue`.
 */
export function parseScheduleSheets(
  sheets: readonly ScheduleSheet[],
  options: ParseOptions = {},
): ParsedSpreadsheet {
  const unitLocked = sheets.some((sheet) => unitFromSheet(sheet.name) !== null);
  const employees = new Map<string, EmployeeRecord>();
  const daysByRegistration: Record<string, Record<WeekDay, DayAssignment>> = {};
  const issues: ImportIssue[] = [];
  let periodStart: string | null = null;
  let dayOrder: readonly WeekDay[] = [];
  let recognized = false;

  for (const sheet of sheets) {
    const layout = findLayout(sheet.rows);
    if (layout === null) {
      continue;
    }
    recognized = true;
    if (dayOrder.length === 0) {
      dayOrder = dayOrderOf(layout);
    }
    periodStart ??= periodIn(sheet.rows);
    const sheetUnit = unitFromSheet(sheet.name);
    const fallbackShift = headerShift(layout, sheet.rows[layout.headerRow] ?? []);
    const where = sheet.name === '' ? '' : `Aba ${sheet.name}: `;

    for (const [rowIndex, row] of sheet.rows.entries()) {
      const line = rowIndex + 1;
      const cell = (column: number): string => clean(row[column] ?? '');
      if (rowIndex <= layout.headerRow || normalize(cell(layout.name)) === 'colaborador') {
        continue;
      }

      const rawDays = new Map<WeekDay, RawDay | null>();
      for (const [day, column] of layout.days) {
        rawDays.set(day, rawDay(row[column] ?? ''));
      }
      const registration = cell(layout.registration);
      const name = cell(layout.name);
      const known = [...rawDays.values()].filter((value) => value !== null);
      if (registration === '') {
        if (name !== '' && known.length > 0) {
          issues.push({ line, message: `${where}matrícula obrigatória para ${name}.` });
        }
        continue;
      }
      if (known.length === 0) {
        continue;
      }
      if (name === '') {
        issues.push({ line, message: `${where}Nome do colaborador é obrigatório` });
        continue;
      }
      if (known.length !== WEEK_DAYS.length) {
        issues.push({
          line,
          message: `${where}dia não reconhecido na semana de ${name}. Use Trabalho, Folga, Férias ou INSS.`,
        });
        continue;
      }

      const restDays = WEEK_DAYS.filter((day) => rawDays.get(day) === 'rest');
      const unit = sheetUnit ?? (unitLocked ? null : (options.unit ?? inferUnit(restDays)));
      if (unit === null) {
        issues.push({
          line,
          message: `${where}Não deu para identificar a unidade de ${name}: as folgas não seguem Administrativo (Sáb + Dom) nem Mooca (Dom + 1 dia). Escolha a unidade manualmente.`,
        });
        continue;
      }

      const previous = employees.get(registration);
      if (previous !== undefined) {
        if (!samePerson(previous.name, name)) {
          issues.push({
            line,
            message: `${where}matrícula ${registration} já é ${previous.name}, não ${name}.`,
          });
        }
        continue;
      }

      try {
        const employee = Employee.create({ registration, name, unit });
        const ownShift = layout.shift === null ? '' : cell(layout.shift);
        const shift = ownShift === '' ? fallbackShift : ownShift;
        const record: EmployeeRecord = {
          registration: employee.registration,
          name: employee.name,
          unit: employee.unit,
        };
        employees.set(employee.registration, shift === '' ? record : { ...record, shift });
        const days = {} as Record<WeekDay, DayAssignment>;
        for (const day of WEEK_DAYS) {
          const raw = rawDays.get(day);
          if (raw === undefined || raw === null) {
            continue;
          }
          days[day] = toAssignment(raw, day, unit);
        }
        daysByRegistration[employee.registration] = days;
      } catch (error) {
        issues.push({
          line,
          message: `${where}${error instanceof Error ? error.message : String(error)}`,
        });
      }
    }
  }

  if (!recognized) {
    return emptyParse([{ line: 1, message: HEADER_MISSING }]);
  }
  return {
    employees: [...employees.values()],
    issues,
    periodStart,
    dayOrder,
    unitLocked,
    daysByRegistration,
  };
}

/**
 * Lê a planilha base (mesmo formato da exportação) e devolve os colaboradores.
 *
 * A unidade sai das folgas da linha: sábado e domingo → Administrativo; domingo mais
 * outro dia → Mooca. Linhas inválidas viram `issues` e não impedem as demais.
 * Quando o mesmo colaborador aparece em várias semanas, vale a primeira ocorrência.
 */
export function parseScheduleCsv(text: string, options: ParseOptions = {}): ParsedSpreadsheet {
  return parseScheduleSheets([{ name: '', rows: parseCsv(text) }], options);
}
