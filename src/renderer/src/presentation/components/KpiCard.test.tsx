import '@testing-library/jest-dom/vitest';
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { KpiCard } from './KpiCard';
import { renderWithTheme } from './renderWithTheme';

describe('KpiCard', () => {
  it('mostra rótulo, valor e rodapé', () => {
    renderWithTheme(<KpiCard label="Colaboradores" value="39" footer="ADMIN 10 · MOOCA 29" />);
    expect(screen.getByText('Colaboradores')).toBeInTheDocument();
    expect(screen.getByText('39')).toBeInTheDocument();
    expect(screen.getByText('ADMIN 10 · MOOCA 29')).toBeInTheDocument();
  });
});
