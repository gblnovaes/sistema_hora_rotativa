import { createTheme, type Theme, type TypographyStyle } from '@mui/material/styles';
import type { ColorModeName, ColorTokens } from './tokens';
import { colorModes, overlay, radius, shadow, spacing, typography } from './tokens';

type ScaleStyle = (typeof typography.scale)[keyof typeof typography.scale];

function fontFamilyFor(family: ScaleStyle['family']): string {
  return family === 'display' ? typography.displayFamily : typography.fontFamily;
}

function typeStyle(style: ScaleStyle): TypographyStyle {
  return {
    fontFamily: fontFamilyFor(style.family),
    fontSize: style.fontSize,
    lineHeight: `${style.lineHeight}px`,
    fontWeight: style.fontWeight,
    ...('letterSpacing' in style ? { letterSpacing: style.letterSpacing } : {}),
    ...('fontVariantNumeric' in style ? { fontVariantNumeric: style.fontVariantNumeric } : {}),
  };
}

type AlertSeverity = 'success' | 'info' | 'warning' | 'error';

function controlFocus(ring: string): Record<string, unknown> {
  return {
    '&:focus-visible, &.Mui-focusVisible': {
      outline: `2px solid ${ring}`,
      outlineOffset: 2,
    },
  };
}

function withAlpha(hex: string, alpha: number): string {
  const red = Number.parseInt(hex.slice(1, 3), 16);
  const green = Number.parseInt(hex.slice(3, 5), 16);
  const blue = Number.parseInt(hex.slice(5, 7), 16);
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

/**
 * Barra fina, em pílula, sem as setas do chrome nativo.
 * O trilho fica transparente para a superfície aparecer por baixo.
 */
function scrollbarSurface(thumb: string, thumbHover: string): Record<string, unknown> {
  return {
    scrollbarWidth: 'thin',
    scrollbarColor: `${thumb} transparent`,
    '&::-webkit-scrollbar': {
      width: 10,
      height: 10,
    },
    '&::-webkit-scrollbar-track': {
      backgroundColor: 'transparent',
    },
    '&::-webkit-scrollbar-thumb': {
      backgroundColor: thumb,
      borderRadius: radius.pill,
      border: '2px solid transparent',
      backgroundClip: 'padding-box',
      minHeight: 24,
    },
    '&::-webkit-scrollbar-thumb:hover': {
      backgroundColor: thumbHover,
    },
    '&::-webkit-scrollbar-button': {
      display: 'none',
      width: 0,
      height: 0,
    },
    '&::-webkit-scrollbar-corner': {
      backgroundColor: 'transparent',
    },
  };
}

function nexoraTheme(mode: ColorModeName): Theme['nexora'] {
  return {
    radius,
    shadow: shadow[mode],
    overlay: {
      sidebarHover: colorModes[mode].sidebarHover,
      ...overlay,
    },
    displayFamily: typography.displayFamily,
    letterSpacing: typography.letterSpacing,
    numeric: typography.numeric,
    wordmarkSize: typography.sizes.md,
    wordmarkWeight: typography.weight.kpi,
    eyebrow: typography.sizes.eyebrow,
  };
}

/**
 * Constrói o tema MUI a partir dos design tokens do modo pedido.
 * Claro e escuro saem do mesmo mapa; a troca não recarrega a página.
 */
export function buildTheme(mode: ColorModeName): Theme {
  const colors: ColorTokens = colorModes[mode];
  const focus = controlFocus(colors.focusRing);

  return createTheme({
    palette: {
      mode,
      primary: {
        main: colors.primary,
        dark: colors.primaryHover,
        light: colors.primarySoft,
        contrastText: colors.onPrimary,
      },
      success: { main: colors.success.fg, light: colors.success.bg },
      warning: { main: colors.warning.fg, light: colors.warning.bg },
      error: { main: colors.danger.fg, light: colors.danger.bg },
      info: { main: colors.info.fg, light: colors.info.bg },
      divider: colors.line,
      background: {
        default: colors.page,
        paper: colors.card,
      },
      text: {
        primary: colors.ink,
        secondary: colors.inkMuted,
        disabled: colors.inkSubtle,
      },
      brand: {
        main: colors.brand,
        contrastText: colors.onBrand,
        sidebar: colors.sidebar,
        onSidebar: colors.onSidebar,
        onSidebarMuted: colors.onSidebarMuted,
        sidebarActive: colors.sidebarActive,
        onSidebarActive: colors.onSidebarActive,
      },
      line: { default: colors.line, strong: colors.lineStrong },
      surface: { sunken: colors.sunken },
      domain: colors.domain,
      heat: colors.heat,
      amber: { main: colors.amber, contrastText: colors.onAmber },
      focusRing: colors.focusRing,
    },
    shape: { borderRadius: radius.md },
    spacing,
    nexora: nexoraTheme(mode),
    typography: {
      fontFamily: typography.fontFamily,
      fontSize: typography.sizes.sm,
      display: typeStyle(typography.scale.display),
      h1: typeStyle(typography.scale.h1),
      h2: typeStyle(typography.scale.h2),
      h3: typeStyle(typography.scale.h3),
      body1: typeStyle(typography.scale.body),
      body2: typeStyle(typography.scale.body),
      caption: typeStyle(typography.scale.caption),
      overline: {
        ...typeStyle(typography.scale.overline),
        textTransform: 'uppercase',
      },
      button: {
        ...typeStyle(typography.scale.bodyStrong),
        textTransform: 'none',
      },
      kpi: typeStyle(typography.scale.kpi),
      kpiSm: typeStyle(typography.scale.kpiSm),
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          '@media (prefers-reduced-motion: reduce)': {
            '*, *::before, *::after': {
              animation: 'none',
              transition: 'none',
            },
          },
          '*': scrollbarSurface(colors.lineStrong, colors.inkMuted),
          // A sidebar é sempre a superfície de marca, mesmo no modo claro.
          'nav *': scrollbarSurface(withAlpha(colors.onSidebarMuted, 0.72), colors.onSidebarMuted),
        },
      },
      MuiButtonBase: {
        styleOverrides: { root: focus },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            borderRadius: radius.sm,
            minHeight: 40,
            ...focus,
          },
        },
      },
      MuiIconButton: {
        styleOverrides: { root: focus },
      },
      MuiToggleButton: {
        styleOverrides: { root: focus },
      },
      MuiTab: {
        styleOverrides: { root: focus },
      },
      MuiListItemButton: {
        styleOverrides: { root: focus },
      },
      MuiInputBase: {
        styleOverrides: {
          root: {
            ...focus,
            // O foco cai no input interno, não na raiz.
            '&:focus-within': {
              outline: `2px solid ${colors.focusRing}`,
              outlineOffset: 2,
            },
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: radius.sm,
            ...focus,
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: colors.lineStrong,
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: colors.lineStrong,
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: colors.lineStrong,
              borderWidth: 1,
            },
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            borderRadius: radius.md,
            border: `1px solid ${colors.line}`,
            backgroundImage: 'none',
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: radius.md,
            border: `1px solid ${colors.line}`,
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          head: {
            backgroundColor: colors.sunken,
            color: colors.inkMuted,
            fontFamily: typography.fontFamily,
            fontSize: typography.scale.overline.fontSize,
            fontWeight: typography.scale.overline.fontWeight,
            letterSpacing: typography.scale.overline.letterSpacing,
            lineHeight: `${typography.scale.overline.lineHeight}px`,
            textTransform: 'uppercase',
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: radius.sm,
            ...focus,
          },
        },
      },
      MuiAlert: {
        styleOverrides: {
          root: ({ ownerState, theme }) => {
            const severity: AlertSeverity = ownerState.severity ?? 'success';
            const tone = theme.palette[severity];
            return {
              backgroundColor: tone.light,
              color: tone.main,
              '& .MuiAlert-icon': { color: tone.main },
            };
          },
        },
      },
    },
  });
}
