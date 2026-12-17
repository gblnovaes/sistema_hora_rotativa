import '@testing-library/jest-dom/vitest';
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import logo from '../../assets/brand/nexora-logo.svg';
import logoReverse from '../../assets/brand/nexora-logo-reverse.svg';
import mark from '../../assets/brand/nexora-mark.svg';
import markReverse from '../../assets/brand/nexora-mark-reverse.svg';
import { BrandLogo } from './BrandLogo';
import { renderWithTheme } from './renderWithTheme';

describe('BrandLogo', () => {
  it.each([
    ['horizontal', 'light', logo],
    ['horizontal', 'reverse', logoReverse],
    ['mark', 'light', mark],
    ['mark', 'reverse', markReverse],
  ] as const)('mostra o arquivo %s no tom %s', (variant, tone, src) => {
    renderWithTheme(<BrandLogo variant={variant} tone={tone} height={32} />);
    const image = screen.getByRole('img', { name: 'Nexora' });
    expect(image).toHaveAttribute('src', src);
    expect(image).toHaveStyle({ height: '32px', width: 'auto' });
  });
});
