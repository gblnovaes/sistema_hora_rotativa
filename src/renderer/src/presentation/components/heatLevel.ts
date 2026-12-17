export type HeatLevel = 1 | 2 | 3 | 4;

/** Nível 1–4 da célula. Zero fica de fora da escala. */
export function heatLevel(count: number, peak: number): HeatLevel | null {
  if (count <= 0 || peak <= 0) {
    return null;
  }
  const step = Math.ceil((count / peak) * 4);
  if (step <= 1) {
    return 1;
  }
  if (step === 2) {
    return 2;
  }
  if (step === 3) {
    return 3;
  }
  return 4;
}
