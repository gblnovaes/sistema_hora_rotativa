import { describe, expect, it } from 'vitest';
import { heatLevel } from './heatLevel';

describe('heatLevel', () => {
  it('deixa o zero fora da escala', () => {
    expect(heatLevel(0, 8)).toBeNull();
    expect(heatLevel(3, 0)).toBeNull();
  });

  it('divide o pico em quatro níveis', () => {
    expect(heatLevel(1, 4)).toBe(1);
    expect(heatLevel(2, 4)).toBe(2);
    expect(heatLevel(3, 4)).toBe(3);
    expect(heatLevel(4, 4)).toBe(4);
  });

  it('não passa de 4 quando a contagem iguala o pico', () => {
    expect(heatLevel(12, 12)).toBe(4);
  });
});
