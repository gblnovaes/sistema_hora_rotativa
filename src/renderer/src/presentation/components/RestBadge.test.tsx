import '@testing-library/jest-dom/vitest';
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RestBadge } from './RestBadge';
import { renderWithTheme } from './renderWithTheme';

describe('RestBadge', () => {
  it.each([
    ['work', 'Trabalho', 'square'],
    ['restFixed', 'Folga fixa', 'square'],
    ['restRotating', 'Folga rotativa', 'circle'],
    ['vacation', 'Férias', 'diamond'],
    ['inss', 'INSS', 'triangle'],
  ] as const)('renderiza %s', (kind, label, shape) => {
    renderWithTheme(<RestBadge kind={kind} />);
    expect(screen.getByText(label)).toBeInTheDocument();
    expect(document.querySelector(`[data-shape="${shape}"]`)).not.toBeNull();
  });

  it('aceita um rótulo curto', () => {
    renderWithTheme(<RestBadge kind="work" label="8h24" />);
    expect(screen.getByText('8h24')).toBeInTheDocument();
  });
});
