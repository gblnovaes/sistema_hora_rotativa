import { describe, expect, it } from 'vitest';
import { DayAssignment } from '@domain/scheduling/DayAssignment';
import { scheduleCellLabel } from './scheduleLabels';

describe('scheduleCellLabel', () => {
  it('mostra 8h24, Folga ou Rotativa na célula da escala', () => {
    expect(scheduleCellLabel(DayAssignment.Work)).toBe('8h24');
    expect(scheduleCellLabel(DayAssignment.FixedRest)).toBe('Folga');
    expect(scheduleCellLabel(DayAssignment.Rest)).toBe('Folga');
    expect(scheduleCellLabel(DayAssignment.RotatingRest)).toBe('Rotativa');
  });

  it('mantém o nome de férias e de INSS', () => {
    expect(scheduleCellLabel(DayAssignment.Vacation)).toBe('Férias');
    expect(scheduleCellLabel(DayAssignment.Inss)).toBe('INSS');
  });
});
