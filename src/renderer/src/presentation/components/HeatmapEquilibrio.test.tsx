import '@testing-library/jest-dom/vitest';
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { colorModes } from '@presentation/theme/tokens';
import { HeatmapEquilibrio } from './HeatmapEquilibrio';
import { renderWithTheme } from './renderWithTheme';

describe('HeatmapEquilibrio', () => {
  it('mostra o número e marca o nível, com texto invertido só no 4', () => {
    renderWithTheme(
      <HeatmapEquilibrio
        columns={['Seg', 'Ter']}
        rows={[
          {
            id: '1',
            label: 'Ana',
            cells: [
              { key: 'mon', value: 0, level: null, ariaLabel: 'Ana, segunda: 0' },
              { key: 'tue', value: 1, level: 1, ariaLabel: 'Ana, terça: 1' },
              { key: 'wed', value: 4, level: 4, ariaLabel: 'Ana, quarta: 4' },
            ],
          },
        ]}
      />,
    );
    expect(screen.getByRole('gridcell', { name: 'Ana, segunda: 0' })).toHaveAttribute(
      'data-level',
      '0',
    );
    expect(screen.getByRole('gridcell', { name: 'Ana, segunda: 0' })).toHaveTextContent('0');
    expect(screen.getByRole('gridcell', { name: 'Ana, segunda: 0' })).toHaveStyle({
      backgroundColor: colorModes.light.sunken,
      color: colorModes.light.ink,
    });
    expect(screen.getByRole('gridcell', { name: 'Ana, terça: 1' })).toHaveStyle({
      backgroundColor: colorModes.light.heat[1],
      color: colorModes.light.ink,
    });
    const hottest = screen.getByRole('gridcell', { name: 'Ana, quarta: 4' });
    expect(hottest).toHaveAttribute('data-level', '4');
    expect(hottest).toHaveTextContent('4');
    expect(hottest).toHaveStyle({
      backgroundColor: colorModes.light.heat[4],
      color: colorModes.light.onPrimary,
    });
  });
});
