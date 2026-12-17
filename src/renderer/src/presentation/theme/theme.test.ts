import { describe, expect, it } from 'vitest';
import { colorModes, radius, shadow, typography } from './tokens';
import { buildTheme } from './theme';

describe('buildTheme', () => {
  it('mapeia a paleta clara', () => {
    const theme = buildTheme('light');
    const colors = colorModes.light;
    expect(theme.palette.mode).toBe('light');
    expect(theme.palette.primary.main).toBe(colors.primary);
    expect(theme.palette.primary.dark).toBe(colors.primaryHover);
    expect(theme.palette.primary.light).toBe(colors.primarySoft);
    expect(theme.palette.primary.contrastText).toBe(colors.onPrimary);
    expect(theme.palette.success.main).toBe(colors.success.fg);
    expect(theme.palette.success.light).toBe(colors.success.bg);
    expect(theme.palette.warning.main).toBe(colors.warning.fg);
    expect(theme.palette.error.main).toBe(colors.danger.fg);
    expect(theme.palette.error.light).toBe(colors.danger.bg);
    expect(theme.palette.info.main).toBe(colors.info.fg);
    expect(theme.palette.background.default).toBe(colors.page);
    expect(theme.palette.background.paper).toBe(colors.card);
    expect(theme.palette.text.primary).toBe(colors.ink);
    expect(theme.palette.text.secondary).toBe(colors.inkMuted);
    expect(theme.palette.brand.sidebar).toBe(colors.sidebar);
    expect(theme.palette.domain.work.bg).toBe(colors.domain.work.bg);
    expect(theme.palette.heat[4]).toBe(colors.heat[4]);
    expect(theme.palette.focusRing).toBe(colors.focusRing);
    expect(theme.shape.borderRadius).toBe(14);
    expect(theme.typography.h2?.fontFamily).toBe(theme.nexora.displayFamily);
    expect(theme.typography.h2?.fontWeight).toBe(700);
  });

  it('mapeia a paleta escura', () => {
    const theme = buildTheme('dark');
    const colors = colorModes.dark;
    expect(theme.palette.mode).toBe('dark');
    expect(theme.palette.primary.main).toBe(colors.primary);
    expect(theme.palette.primary.contrastText).toBe(colors.onPrimary);
    expect(theme.palette.background.default).toBe(colors.page);
    expect(theme.palette.background.paper).toBe(colors.card);
    expect(theme.palette.text.primary).toBe(colors.ink);
    expect(theme.palette.brand.sidebar).toBe(colors.sidebar);
    expect(theme.palette.brand.onSidebarActive).toBe(colors.onSidebarActive);
    expect(theme.palette.domain.restRotating.fg).toBe(colors.domain.restRotating.fg);
    expect(theme.palette.heat[1]).toBe(colors.heat[1]);
  });

  it('estiliza botão, campo, cartão e foco visível', () => {
    const theme = buildTheme('light');
    const button = theme.components?.MuiButton?.styleOverrides?.root;
    expect(button).toMatchObject({
      textTransform: 'none',
      borderRadius: 8,
      minHeight: 40,
    });
    const field = theme.components?.MuiOutlinedInput?.styleOverrides?.root;
    expect(field).toMatchObject({ borderRadius: 8 });
    const input = theme.components?.MuiInputBase?.styleOverrides?.root;
    expect(input).toMatchObject({
      '&:focus-within': {
        outline: `2px solid ${colorModes.light.focusRing}`,
        outlineOffset: 2,
      },
    });
    const paper = theme.components?.MuiPaper?.styleOverrides?.root;
    expect(paper).toMatchObject({
      borderRadius: 14,
      border: `1px solid ${colorModes.light.line}`,
    });
    const card = theme.components?.MuiCard?.styleOverrides?.root;
    expect(card).toMatchObject({
      borderRadius: 14,
      border: `1px solid ${colorModes.light.line}`,
    });
    expect(field).toMatchObject({
      '& .MuiOutlinedInput-notchedOutline': { borderColor: colorModes.light.lineStrong },
      '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: colorModes.light.lineStrong },
      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
        borderColor: colorModes.light.lineStrong,
        borderWidth: 1,
      },
    });
    const tableHead = theme.components?.MuiTableCell?.styleOverrides?.head;
    expect(tableHead).toMatchObject({
      backgroundColor: colorModes.light.sunken,
      fontSize: typography.scale.overline.fontSize,
      fontWeight: typography.scale.overline.fontWeight,
      letterSpacing: typography.scale.overline.letterSpacing,
      lineHeight: `${typography.scale.overline.lineHeight}px`,
      textTransform: 'uppercase',
    });
    const chip = theme.components?.MuiChip?.styleOverrides?.root;
    expect(chip).toMatchObject({ borderRadius: radius.sm });
    const alertRoot = theme.components?.MuiAlert?.styleOverrides?.root;
    expect(typeof alertRoot).toBe('function');
    if (typeof alertRoot === 'function') {
      expect(
        alertRoot({
          ownerState: { severity: 'warning' },
          theme,
        } as never),
      ).toMatchObject({
        backgroundColor: colorModes.light.warning.bg,
        color: colorModes.light.warning.fg,
        '& .MuiAlert-icon': { color: colorModes.light.warning.fg },
      });
    }
    const focus = theme.components?.MuiButtonBase?.styleOverrides?.root;
    expect(focus).toMatchObject({
      '&:focus-visible, &.Mui-focusVisible': {
        outline: `2px solid ${colorModes.light.focusRing}`,
        outlineOffset: 2,
      },
    });
    const baseline = theme.components?.MuiCssBaseline?.styleOverrides;
    expect(baseline).toMatchObject({
      '@media (prefers-reduced-motion: reduce)': {
        '*, *::before, *::after': { animation: 'none', transition: 'none' },
      },
    });
  });

  it('aplica a escala tipográfica do design', () => {
    const theme = buildTheme('light');
    const { scale } = typography;
    expect(theme.typography.display).toMatchObject({
      fontFamily: typography.displayFamily,
      fontSize: scale.display.fontSize,
      lineHeight: `${scale.display.lineHeight}px`,
      fontWeight: scale.display.fontWeight,
      letterSpacing: scale.display.letterSpacing,
    });
    expect(theme.typography.h1).toMatchObject({
      fontFamily: typography.displayFamily,
      fontSize: scale.h1.fontSize,
      lineHeight: `${scale.h1.lineHeight}px`,
      fontWeight: scale.h1.fontWeight,
      letterSpacing: scale.h1.letterSpacing,
    });
    expect(theme.typography.h2).toMatchObject({
      fontFamily: typography.displayFamily,
      fontSize: scale.h2.fontSize,
      lineHeight: `${scale.h2.lineHeight}px`,
      fontWeight: scale.h2.fontWeight,
    });
    expect(theme.typography.h3).toMatchObject({
      fontFamily: typography.fontFamily,
      fontSize: scale.h3.fontSize,
      lineHeight: `${scale.h3.lineHeight}px`,
      fontWeight: scale.h3.fontWeight,
    });
    expect(theme.typography.body1).toMatchObject({
      fontFamily: typography.fontFamily,
      fontSize: scale.body.fontSize,
      lineHeight: `${scale.body.lineHeight}px`,
      fontWeight: scale.body.fontWeight,
    });
    expect(theme.typography.caption).toMatchObject({
      fontSize: scale.caption.fontSize,
      lineHeight: `${scale.caption.lineHeight}px`,
    });
    expect(theme.typography.overline).toMatchObject({
      fontSize: scale.overline.fontSize,
      fontWeight: scale.overline.fontWeight,
      letterSpacing: scale.overline.letterSpacing,
      textTransform: 'uppercase',
    });
    expect(theme.typography.button).toMatchObject({
      fontSize: scale.bodyStrong.fontSize,
      fontWeight: scale.bodyStrong.fontWeight,
      textTransform: 'none',
    });
    expect(theme.typography.kpi).toMatchObject({
      fontFamily: typography.displayFamily,
      fontSize: scale.kpi.fontSize,
      lineHeight: `${scale.kpi.lineHeight}px`,
      fontWeight: scale.kpi.fontWeight,
      letterSpacing: scale.kpi.letterSpacing,
      fontVariantNumeric: scale.kpi.fontVariantNumeric,
    });
    expect(theme.typography.kpiSm).toMatchObject({
      fontFamily: typography.displayFamily,
      fontSize: scale.kpiSm.fontSize,
      lineHeight: `${scale.kpiSm.lineHeight}px`,
      fontWeight: scale.kpiSm.fontWeight,
    });
  });

  it('aplica sombra e hover da sidebar do modo', () => {
    const dark = buildTheme('dark');
    expect(dark.nexora.shadow.card).toBe(shadow.dark.card);
    expect(dark.nexora.overlay.sidebarHover).toBe(colorModes.dark.sidebarHover);
    const light = buildTheme('light');
    expect(light.nexora.shadow.card).toBe(shadow.light.card);
    expect(light.nexora.shadow.popover).toBe(shadow.light.popover);
    expect(light.nexora.overlay.sidebarHover).toBe(colorModes.light.sidebarHover);
  });

  it.each(['light', 'dark'] as const)(
    'pinta a barra de rolagem com a paleta do modo %s',
    (mode) => {
      const colors = colorModes[mode];
      const baseline = buildTheme(mode).components?.MuiCssBaseline?.styleOverrides;
      expect(baseline).toMatchObject({
        '*': {
          scrollbarWidth: 'thin',
          scrollbarColor: `${colors.lineStrong} transparent`,
          '&::-webkit-scrollbar-thumb': {
            backgroundColor: colors.lineStrong,
            borderRadius: 999,
          },
          '&::-webkit-scrollbar-thumb:hover': {
            backgroundColor: colors.inkMuted,
          },
          '&::-webkit-scrollbar-button': { display: 'none' },
        },
        'nav *': {
          scrollbarColor: `rgba(${hexChannel(colors.onSidebarMuted, 1)}, ${hexChannel(colors.onSidebarMuted, 3)}, ${hexChannel(colors.onSidebarMuted, 5)}, 0.72) transparent`,
          '&::-webkit-scrollbar-thumb:hover': {
            backgroundColor: colors.onSidebarMuted,
          },
        },
      });
    },
  );
});

function hexChannel(hex: string, offset: number): number {
  return Number.parseInt(hex.slice(offset, offset + 2), 16);
}
