import { describe, expect, it } from 'vitest';
import { Unit } from '@domain/scheduling/Unit';
import { visibleScheduleRows } from './visibleSchedule';

const rows = [
  { registration: '17', name: 'Célia', unit: Unit.Loja680 },
  { registration: '132', name: 'Lina', unit: Unit.Administrativo },
  { registration: '150', name: 'Adriana', unit: Unit.Administrativo },
  { registration: '260', name: 'Amanda', unit: Unit.Mooca },
];

describe('visibleScheduleRows', () => {
  it('mostra a equipe inteira quando não há unidade nem colaborador', () => {
    expect(visibleScheduleRows(rows, { unitId: null, registration: null })).toEqual(rows);
  });

  it('fica só com a unidade escolhida', () => {
    expect(
      visibleScheduleRows(rows, { unitId: Unit.Administrativo, registration: null }).map(
        (row) => row.registration,
      ),
    ).toEqual(['132', '150']);
  });

  it('cruza unidade e colaborador', () => {
    expect(
      visibleScheduleRows(rows, { unitId: Unit.Mooca, registration: '260' }).map((row) => row.name),
    ).toEqual(['Amanda']);
    expect(visibleScheduleRows(rows, { unitId: Unit.Administrativo, registration: '260' })).toEqual(
      [],
    );
  });
});
