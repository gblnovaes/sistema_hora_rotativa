import { createTheme, type Theme } from '@mui/material/styles';
import type { ColorModeName, ColorTokens } from './tokens';
import { colorModes, overlay, radius, shadow, spacing, typography } from './tokens';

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
      h1: {
        fontFamily: typography.displayFamily,
        fontSize: typography.sizes.xxl,
        fontWeight: typography.weight.kpi,
        fontVariantNumeric: typography.numeric,
      },
      h2: {
        fontFamily: typography.displayFamily,
        fontSize: typography.sizes.xl,
        fontWeight: typography.weight.title,
      },
      h3: { fontSize: typography.sizes.lg, fontWeight: 600 },
      body1: {
        fontSize: typography.sizes.sm,
        lineHeight: `${typography.lineHeight.text}px`,
      },
      body2: {
        fontSize: typography.sizes.sm,
        lineHeight: `${typography.lineHeight.text}px`,
      },
      button: { textTransform: 'none', fontWeight: 500 },
      kpi: {
        fontFamily: typography.displayFamily,
        fontSize: typography.sizes.xxl,
        fontWeight: typography.weight.kpi,
        fontVariantNumeric: typography.numeric,
        lineHeight: 1.15,
      },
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
        styleOverrides: { root: focus },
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
            fontSize: typography.sizes.overline,
            fontWeight: 700,
            letterSpacing: typography.letterSpacing.wordmark,
            lineHeight: 1.4,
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
