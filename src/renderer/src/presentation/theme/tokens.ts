/**
 * Design tokens do Nexora. Fonte única de cores, espaçamento e tipografia.
 * O tema MUI lê `colorModes` conforme o modo. `palette` espelha o claro no
 * formato anterior e sai quando as views passarem a ler o tema.
 */

interface Swatch {
  readonly bg: string;
  readonly fg: string;
  readonly mark: string;
}

interface SemanticPair {
  readonly fg: string;
  readonly bg: string;
}

export interface ColorTokens {
  readonly page: string;
  readonly card: string;
  readonly sunken: string;
  readonly line: string;
  readonly lineStrong: string;
  readonly ink: string;
  readonly inkMuted: string;
  readonly inkSubtle: string;
  readonly brand: string;
  readonly onBrand: string;
  readonly sidebar: string;
  readonly onSidebar: string;
  readonly onSidebarMuted: string;
  readonly sidebarActive: string;
  readonly onSidebarActive: string;
  readonly primary: string;
  readonly primaryHover: string;
  readonly primarySoft: string;
  readonly onPrimary: string;
  readonly focusRing: string;
  readonly amber: string;
  readonly onAmber: string;
  readonly success: SemanticPair;
  readonly warning: SemanticPair;
  readonly danger: SemanticPair;
  readonly info: SemanticPair;
  readonly domain: {
    readonly work: Swatch;
    readonly restFixed: Swatch;
    readonly restRotating: Swatch;
    readonly vacation: Swatch;
    readonly inss: Swatch;
  };
  readonly heat: {
    readonly 1: string;
    readonly 2: string;
    readonly 3: string;
    readonly 4: string;
  };
}

export const colorModes = {
  light: {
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
    heat: {
      1: '#e4eafb',
      2: '#b9c7f3',
      3: '#6f8ae0',
      4: '#2f55c8',
    },
  },
  dark: {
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
    onSidebar: '#ffffff',
    onSidebarMuted: '#a9b4ca',
    sidebarActive: '#e6ecfb',
    onSidebarActive: '#101c38',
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
    heat: {
      1: '#1b2a55',
      2: '#2b4283',
      3: '#4c66b8',
      4: '#8fa8f5',
    },
  },
} as const satisfies Record<string, ColorTokens>;

export type ColorModeName = keyof typeof colorModes;

/** Unidade do `theme.spacing` do MUI. A escala nomeada abaixo é 4/8/12/16/24/32/48. */
export const spacing = 8;

export const space = {
  4: 4,
  8: 8,
  12: 12,
  16: 16,
  24: 24,
  32: 32,
  48: 48,
} as const;

export const radius = {
  xs: 4,
  sm: 8,
  md: 14,
  lg: 20,
  pill: 999,
} as const;

export const typography = {
  fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
  displayFamily: "'Manrope', 'Inter', system-ui, sans-serif",
  sizes: { xs: 12, sm: 14, md: 16, lg: 20, xl: 24, xxl: 32, overline: 11, eyebrow: 10 },
  lineHeight: { text: 20 },
  weight: { title: 700, kpi: 800 },
  letterSpacing: { wordmark: '0.04em', eyebrow: '0.14em' },
  numeric: 'tabular-nums',
} as const;

/** Sombras. O rgba fica no token, nunca no componente. */
export const shadow = {
  card: '0 1px 3px rgba(20, 33, 61, 0.06), 0 8px 24px rgba(20, 33, 61, 0.05)',
  popover: '0 8px 24px rgba(20, 33, 61, 0.12)',
  login: '0 18px 50px rgba(20, 33, 61, 0.28)',
  greeting: '0 10px 28px rgba(23, 48, 90, 0.3)',
  pill: '0 1px 3px rgba(20, 33, 61, 0.06)',
} as const;

/** Velaturas sobre superfície de marca. */
export const overlay = {
  sidebarHover: 'rgba(255, 255, 255, 0.12)',
  sidebarLine: 'rgba(255, 255, 255, 0.18)',
  onBrandMuted: 'rgba(255, 255, 255, 0.85)',
  onBrandSoft: 'rgba(255, 255, 255, 0.9)',
  onBrandLine: 'rgba(255, 255, 255, 0.6)',
} as const;

const light = colorModes.light;

/**
 * Formato anterior, preso ao modo claro, para os componentes que ainda
 * importam a paleta direto. O tema da etapa seguinte deixa de usá-lo.
 */
export const palette = {
  neutral: {
    0: light.card,
    50: light.page,
    100: light.sunken,
    200: light.line,
    300: light.inkSubtle,
    500: light.inkMuted,
    700: light.ink,
    900: light.ink,
  },
  primary: {
    main: light.primary,
    dark: light.primaryHover,
    light: light.primarySoft,
    contrast: light.onPrimary,
  },
  brand: {
    sidebar: light.sidebar,
    sidebarDeep: light.brand,
    onSidebar: light.onSidebar,
    onSidebarMuted: light.onSidebarMuted,
    activePillText: light.onSidebarActive,
  },
  chart: {
    gradientTop: light.primary,
    gradientBottom: light.primaryHover,
    track: light.sunken,
  },
  semantic: {
    success: light.success.fg,
    warning: light.warning.fg,
    error: light.danger.fg,
    info: light.info.fg,
  },
  domain: {
    work: light.domain.work.mark,
    fixedRest: light.domain.restFixed.mark,
    rotatingRest: light.domain.restRotating.mark,
    vacation: light.domain.vacation.mark,
    inss: light.domain.inss.mark,
  },
} as const;
