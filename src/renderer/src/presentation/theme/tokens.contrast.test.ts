import { describe, expect, it } from 'vitest';
import { colorModes, type ColorModeName, type ColorTokens } from './tokens';

/** Contraste mínimo WCAG AA para texto comum. */
const AA = 4.5;

function channel(hex: string, offset: number): number {
  const value = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  return 0.2126 * channel(hex, 1) + 0.7152 * channel(hex, 3) + 0.0722 * channel(hex, 5);
}

function contrast(foreground: string, background: string): number {
  const lighter = Math.max(luminance(foreground), luminance(background));
  const darker = Math.min(luminance(foreground), luminance(background));
  return (lighter + 0.05) / (darker + 0.05);
}

function textPairs(colors: ColorTokens): readonly (readonly [string, string, string])[] {
  const surfaces = ['page', 'card', 'sunken'] as const;
  const inks = ['ink', 'inkMuted', 'inkSubtle'] as const;
  const pairs: (readonly [string, string, string])[] = [];
  for (const surface of surfaces) {
    for (const ink of inks) {
      pairs.push([`${ink} sobre ${surface}`, colors[ink], colors[surface]]);
    }
  }
  const semantics = ['success', 'warning', 'danger', 'info'] as const;
  for (const name of semantics) {
    pairs.push(
      [`${name} sobre o fundo suave`, colors[name].fg, colors[name].bg],
      [`${name} sobre card`, colors[name].fg, colors.card],
    );
  }
  pairs.push(
    ['onBrand sobre brand', colors.onBrand, colors.brand],
    ['onSidebar sobre sidebar', colors.onSidebar, colors.sidebar],
    ['onSidebarMuted sobre sidebar', colors.onSidebarMuted, colors.sidebar],
    ['onSidebarActive sobre sidebarActive', colors.onSidebarActive, colors.sidebarActive],
    ['onPrimary sobre primary', colors.onPrimary, colors.primary],
    ['onAmber sobre amber', colors.onAmber, colors.amber],
    ['primary sobre page', colors.primary, colors.page],
    ['primary sobre card', colors.primary, colors.card],
    ['primary sobre primarySoft', colors.primary, colors.primarySoft],
    ['ink sobre primarySoft', colors.ink, colors.primarySoft],
    ['work', colors.domain.work.fg, colors.domain.work.bg],
    ['restFixed', colors.domain.restFixed.fg, colors.domain.restFixed.bg],
    ['restRotating', colors.domain.restRotating.fg, colors.domain.restRotating.bg],
    ['vacation', colors.domain.vacation.fg, colors.domain.vacation.bg],
    ['inss', colors.domain.inss.fg, colors.domain.inss.bg],
    ['ink sobre heat 1', colors.ink, colors.heat[1]],
    ['ink sobre heat 2', colors.ink, colors.heat[2]],
    ['ink sobre heat 3', colors.ink, colors.heat[3]],
    ['onPrimary sobre heat 4', colors.onPrimary, colors.heat[4]],
  );
  return pairs;
}

describe('contraste dos tokens Nexora', () => {
  it.each(['light', 'dark'] as const satisfies readonly ColorModeName[])(
    'mantém AA nos pares de texto do modo %s',
    (mode) => {
      for (const [label, foreground, background] of textPairs(colorModes[mode])) {
        expect(contrast(foreground, background), label).toBeGreaterThanOrEqual(AA);
      }
    },
  );
});
