import '@testing-library/jest-dom/vitest';
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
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
              { key: 'tue', value: 4, level: 4, ariaLabel: 'Ana, terça: 4' },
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
    expect(screen.getByRole('gridcell', { name: 'Ana, terça: 4' })).toHaveAttribute(
      'data-level',
      '4',
    );
    expect(screen.getByRole('gridcell', { name: 'Ana, terça: 4' })).toHaveTextContent('4');
  });
});
