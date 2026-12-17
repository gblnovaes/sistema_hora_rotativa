import { describe, expect, it } from 'vitest';
import { windowChrome } from '@shared/windowChrome';
import { colorModes, radius, shadow, space, spacing, typography } from './tokens';

describe('tokens do Nexora', () => {
  it('reusa page e ink da barra da janela', () => {
    expect(colorModes.light.page).toBe(windowChrome.light.color);
    expect(colorModes.light.ink).toBe(windowChrome.light.symbolColor);
    expect(colorModes.dark.page).toBe(windowChrome.dark.color);
    expect(colorModes.dark.ink).toBe(windowChrome.dark.symbolColor);
  });

  it('espelha a paleta clara do design', () => {
    expect(colorModes.light).toMatchObject({
      page: '#f4f6fa',
      card: '#ffffff',
      sunken: '#e9edf4',
      line: '#dde2ec',
      lineStrong: '#7d8799',
      ink: '#14213d',
      inkMuted: '#4a5568',
      inkSubtle: '#5f6b7e',
      brand: '#17305a',
      onBrand: '#ffffff',
      sidebar: '#17305a',
      sidebarHover: '#ffffff1f',
      onSidebar: '#ffffff',
      onSidebarMuted: '#b9c6e4',
      sidebarActive: '#ffffff',
      onSidebarActive: '#17305a',
      primary: '#2f55c8',
      primaryHover: '#2342a6',
      primarySoft: '#e4eafb',
      onPrimary: '#ffffff',
      focusRing: '#2f55c8',
      amber: '#e8a13b',
      onAmber: '#1b1405',
      success: { fg: '#187a52', bg: '#ddf3e8' },
      warning: { fg: '#7a4e00', bg: '#fcebc8' },
      danger: { fg: '#b3261e', bg: '#fbe1de' },
      info: { fg: '#14607f', bg: '#dceff7' },
      domain: {
        work: { bg: '#e4eafb', fg: '#1f3c96', mark: '#2f55c8' },
        restFixed: { bg: '#e6e9f0', fg: '#3f495c', mark: '#7d8799' },
        restRotating: { bg: '#fcebc8', fg: '#6b4300', mark: '#b87400' },
        vacation: { bg: '#d9eef5', fg: '#124f67', mark: '#2f7f9f' },
        inss: { bg: '#f5dfe5', fg: '#7a2d44', mark: '#8d3d52' },
      },
      heat: { 1: '#e4eafb', 2: '#b9c7f3', 3: '#6f8ae0', 4: '#2f55c8' },
    });
  });

  it('espelha a paleta escura do design', () => {
    expect(colorModes.dark).toMatchObject({
      page: '#0e1526',
      card: '#151e33',
      sunken: '#0a1020',
      line: '#26304a',
      lineStrong: '#5d6b88',
      ink: '#eaf0fb',
      inkMuted: '#a9b4ca',
      inkSubtle: '#8f9bb3',
      brand: '#3b5ea8',
      onBrand: '#ffffff',
      sidebar: '#101c38',
      sidebarHover: '#ffffff14',
      onSidebar: '#eaf0fb',
      onSidebarMuted: '#a9b4ca',
      sidebarActive: '#e6ecfb',
      onSidebarActive: '#17305a',
      primary: '#8fa8f5',
      primaryHover: '#b0c1fa',
      primarySoft: '#1b2a55',
      onPrimary: '#0e1526',
      focusRing: '#8fa8f5',
      amber: '#e8a13b',
      onAmber: '#1b1405',
      success: { fg: '#6fd3a3', bg: '#123a2b' },
      warning: { fg: '#f2c46b', bg: '#3f2e0c' },
      danger: { fg: '#ff9b92', bg: '#4a1b1a' },
      info: { fg: '#7ccbe8', bg: '#11364a' },
      domain: {
        work: { bg: '#1d2b5a', fg: '#b6c6fa', mark: '#8fa8f5' },
        restFixed: { bg: '#252d40', fg: '#c5ccda', mark: '#8f9bb3' },
        restRotating: { bg: '#4a3510', fg: '#f7d58e', mark: '#e8a13b' },
        vacation: { bg: '#12394a', fg: '#a9dcee', mark: '#5db6d6' },
        inss: { bg: '#4a1f2d', fg: '#f2bfcd', mark: '#d4748d' },
      },
      heat: { 1: '#1b2a55', 2: '#2b4283', 3: '#4c66b8', 4: '#8fa8f5' },
    });
  });

  it('separa a sombra de card e popover por modo', () => {
    expect(shadow.light.card).toBe('0 1px 2px #14213d0f, 0 4px 12px #14213d0a');
    expect(shadow.dark.card).toBe('0 1px 2px #00000066');
    expect(shadow.light.popover).toBe('0 8px 24px #14213d26');
    expect(shadow.dark.popover).toBe('0 8px 24px #00000099');
  });

  it('fixa espaço, raio e a escala Manrope/Inter', () => {
    expect(spacing).toBe(8);
    expect(space).toEqual({ 4: 4, 8: 8, 12: 12, 16: 16, 24: 24, 32: 32, 48: 48 });
    expect(radius).toEqual({ xs: 4, sm: 8, md: 14, lg: 20, pill: 999 });
    expect(typography.fontFamily).toBe('"Inter", system-ui, -apple-system, "Segoe UI", sans-serif');
    expect(typography.displayFamily).toBe('"Manrope", "Inter", system-ui, sans-serif');
    expect(typography.scale).toEqual({
      display: {
        family: 'display',
        fontSize: 32,
        lineHeight: 40,
        fontWeight: 800,
        letterSpacing: '-0.02em',
      },
      h1: {
        family: 'display',
        fontSize: 24,
        lineHeight: 32,
        fontWeight: 700,
        letterSpacing: '-0.01em',
      },
      h2: { family: 'display', fontSize: 20, lineHeight: 28, fontWeight: 700 },
      h3: { family: 'sans', fontSize: 16, lineHeight: 24, fontWeight: 600 },
      body: { family: 'sans', fontSize: 14, lineHeight: 20, fontWeight: 400 },
      bodyStrong: { family: 'sans', fontSize: 14, lineHeight: 20, fontWeight: 600 },
      caption: { family: 'sans', fontSize: 12, lineHeight: 16, fontWeight: 400 },
      overline: {
        family: 'sans',
        fontSize: 11,
        lineHeight: 16,
        fontWeight: 600,
        letterSpacing: '0.08em',
      },
      kpi: {
        family: 'display',
        fontSize: 32,
        lineHeight: 36,
        fontWeight: 800,
        letterSpacing: '-0.02em',
        fontVariantNumeric: 'tabular-nums',
      },
      kpiSm: { family: 'display', fontSize: 20, lineHeight: 24, fontWeight: 700 },
    });
  });
});
