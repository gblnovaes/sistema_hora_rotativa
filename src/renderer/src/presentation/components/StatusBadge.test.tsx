import '@testing-library/jest-dom/vitest';
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithTheme } from './renderWithTheme';
import { StatusBadge, type StatusTone } from './StatusBadge';

const TONES: readonly StatusTone[] = ['success', 'warning', 'danger', 'info', 'neutral'];

describe('StatusBadge', () => {
  it.each(TONES)('mostra ícone e a palavra no tom %s', (tone) => {
    renderWithTheme(<StatusBadge tone={tone} label="Atendido" />);
    expect(screen.getByText('Atendido')).toBeInTheDocument();
    expect(document.querySelector('svg')).not.toBeNull();
  });
});
