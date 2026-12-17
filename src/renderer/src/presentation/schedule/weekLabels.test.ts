import { describe, expect, it } from 'vitest';
import { WeekDay } from '@domain/scheduling/WeekDay';
import { savedAtLabel, scheduleDayHeaderLabel, weekRangeLabel, weekTabLabel } from './weekLabels';

describe('weekLabels', () => {
  it('junta o dia da semana com dia e mês na grade', () => {
    expect(scheduleDayHeaderLabel(WeekDay.Monday, '2026-11-09')).toBe('Seg, 09/11');
    expect(scheduleDayHeaderLabel(WeekDay.Sunday, '2026-11-09')).toBe('Dom, 15/11');
  });

  it('mostra o intervalo de segunda a domingo', () => {
    expect(weekRangeLabel('2026-11-09')).toBe('09/11 – 15/11');
  });

  it('atravessa a virada de mês e de ano', () => {
    expect(weekRangeLabel('2026-12-28')).toBe('28/12 – 03/01');
  });

  it('destaca a semana atual na aba', () => {
    expect(weekTabLabel(0, '2026-11-09')).toBe('Atual · 09/11 – 15/11');
    expect(weekTabLabel(2, '2026-11-23')).toBe('23/11 – 29/11');
  });

  it('nomeia a semana importada pelo período do arquivo, sem chamar de atual', () => {
    expect(weekTabLabel(0, '2026-12-13', true)).toBe('Importada · 13/12 – 19/12');
  });

  it('mostra quando a escala foi salva, no horário local', () => {
    const local = new Date(2026, 10, 10, 8, 5).toISOString();
    expect(savedAtLabel(local)).toBe('10/11/2026 às 08:05');
  });
});
