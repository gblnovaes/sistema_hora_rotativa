/**
 * Cores da barra nativa da janela. São `page` e `ink` do tema:
 * o chrome acompanha a superfície, e o main não importa o renderer.
 * `tokens.ts` reutiliza estes valores para não haver duas fontes.
 */
export const windowChrome = {
  light: { color: '#f4f6fa', symbolColor: '#14213d' },
  dark: { color: '#0e1526', symbolColor: '#eaf0fb' },
} as const;

export type WindowChromeMode = keyof typeof windowChrome;

export function isWindowChromeMode(value: unknown): value is WindowChromeMode {
  return value === 'light' || value === 'dark';
}
