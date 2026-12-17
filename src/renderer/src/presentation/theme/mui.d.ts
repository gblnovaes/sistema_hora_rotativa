import type { CSSProperties } from 'react';
import type { ColorTokens } from './tokens';

export interface BrandTokens {
  readonly main: string;
  readonly contrastText: string;
  readonly sidebar: string;
  readonly onSidebar: string;
  readonly onSidebarMuted: string;
  readonly sidebarActive: string;
  readonly onSidebarActive: string;
}

export interface NexoraTheme {
  readonly radius: {
    readonly xs: number;
    readonly sm: number;
    readonly md: number;
    readonly lg: number;
    readonly pill: number;
  };
  readonly shadow: {
    readonly card: string;
    readonly popover: string;
    readonly login: string;
    readonly greeting: string;
    readonly pill: string;
  };
  readonly overlay: {
    readonly sidebarHover: string;
    readonly sidebarLine: string;
    readonly onBrandMuted: string;
    readonly onBrandSoft: string;
    readonly onBrandLine: string;
  };
  readonly displayFamily: string;
  readonly letterSpacing: {
    readonly wordmark: string;
    readonly eyebrow: string;
  };
  readonly numeric: string;
  readonly wordmarkSize: number;
  readonly wordmarkWeight: number;
  readonly eyebrow: number;
}

declare module '@mui/material/styles' {
  interface Palette {
    brand: BrandTokens;
    line: { readonly default: string; readonly strong: string };
    surface: { readonly sunken: string };
    domain: ColorTokens['domain'];
    heat: ColorTokens['heat'];
    amber: { readonly main: string; readonly contrastText: string };
    focusRing: string;
  }

  interface PaletteOptions {
    brand?: BrandTokens;
    line?: { readonly default: string; readonly strong: string };
    surface?: { readonly sunken: string };
    domain?: ColorTokens['domain'];
    heat?: ColorTokens['heat'];
    amber?: { readonly main: string; readonly contrastText: string };
    focusRing?: string;
  }

  interface Theme {
    nexora: NexoraTheme;
  }

  interface ThemeOptions {
    nexora?: NexoraTheme;
  }

  interface TypographyVariants {
    display: CSSProperties;
    kpi: CSSProperties;
    kpiSm: CSSProperties;
  }

  interface TypographyVariantsOptions {
    display?: CSSProperties;
    kpi?: CSSProperties;
    kpiSm?: CSSProperties;
  }
}

declare module '@mui/material/Typography' {
  interface TypographyPropsVariantOverrides {
    display: true;
    kpi: true;
    kpiSm: true;
  }
}
