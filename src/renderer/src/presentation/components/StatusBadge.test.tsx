import '@testing-library/jest-dom/vitest';
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithTheme } from './renderWithTheme';
import { StatusBadge, type StatusTone } from './StatusBadge';

const TONES: readonly StatusTone[] = ['success', 'warning', 'danger', 'info', 'neutral'];

describe('StatusBadge', () => {
  it.each(TONES)('mostra ícone e a palavra no tom %s', (tone) => {
    const { unmount } = renderWithTheme(<StatusBadge tone={tone} label="Atendido" />);
    expect(screen.getByText('Atendido')).toBeInTheDocument();
    const icon = document.querySelector('svg');
    expect(icon).not.toBeNull();
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    unmount();
  });

  it('deixa 4px entre o ícone e a palavra', () => {
    renderWithTheme(<StatusBadge tone="warning" label="Pendente" />);
    expect(screen.getByText('Pendente')).toHaveStyle({ gap: '4px' });
  });
});
