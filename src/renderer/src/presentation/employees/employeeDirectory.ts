/** Texto da coluna Departamento quando o colaborador ainda não tem um. */
export const EMPTY_DEPARTMENT = 'Vazio';

/** Colaborador como a tela de cadastro o manipula. */
export interface EmployeeRecord {
  readonly registration: string;
  readonly name: string;
  /**
   * Unidade que define as folgas na escala. Continua obrigatória para o
   * escalonador, que trata cada colaborador por uma política de folga.
   */
  readonly unit: string;
  /**
   * Todas as unidades do colaborador, quando há mais de uma. A primeira é
   * sempre `unit`. Ausente significa que ele está só em `unit`.
   */
  readonly units?: readonly string[];
  /**
   * Departamento do colaborador. Ausente ou em branco vale `EMPTY_DEPARTMENT`.
   */
  readonly department?: string;
  /** Horário como aparece na planilha (ex.: `08:00h as 17:24h`). Opcional. */
  readonly shift?: string;
}

/** Unidades marcadas, com a principal na frente. Sem `units`, vale só `unit`. Lista vazia permanece vazia. */
export function unitsOf(record: Pick<EmployeeRecord, 'unit' | 'units'>): readonly string[] {
  if (record.units === undefined) {
    return [record.unit];
  }
  const unique: string[] = [];
  for (const unit of record.units) {
    if (!unique.includes(unit)) {
      unique.push(unit);
    }
  }
  if (!unique.includes(record.unit)) {
    return unique;
  }
  return [record.unit, ...unique.filter((unit) => unit !== record.unit)];
}

/** Departamento gravado, ou "Vazio" quando o cadastro ainda não tem um. */
export function departmentOf(record: Pick<EmployeeRecord, 'department'>): string {
  const value = record.department?.trim() ?? '';
  return value.length === 0 ? EMPTY_DEPARTMENT : value;
}

/**
 * Porta do cadastro de colaboradores no renderer.
 *
 * Hoje é implementada sobre `localStorage`; amanhã pode ser trocada por uma que
 * fale com o processo main via IPC, sem mudar o ViewModel. Por isso é assíncrona.
 */
export interface EmployeeDirectory {
  list(): Promise<readonly EmployeeRecord[]>;
  /** Insere ou atualiza pelo número de matrícula. */
  save(record: EmployeeRecord): Promise<void>;
  remove(registration: string): Promise<void>;
}
