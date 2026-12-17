import '@testing-library/jest-dom/vitest';
import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { colorModes } from '@presentation/theme/tokens';
import { renderWithTheme } from './renderWithTheme';
import { WeekGrid, type WeekGridRow } from './WeekGrid';

const ROWS: readonly WeekGridRow[] = [
  {
    id: '1',
    name: 'Ana',
    cells: [
      { key: 'mon', text: '8h24', kind: 'work', ariaLabel: 'Ana, segunda: trabalho' },
      { key: 'tue', text: 'Rotativa', kind: 'restRotating', ariaLabel: 'Ana, terça: rotativa' },
    ],
  },
  {
    id: '2',
    name: 'Bia',
    cells: [
      { key: 'mon', text: 'Folga', kind: 'restFixed', ariaLabel: 'Bia, segunda: folga' },
      {
        key: 'tue',
        text: '8h24',
        kind: 'work',
        ariaLabel: 'Bia, terça: trabalho',
        activatable: true,
      },
    ],
  },
];

describe('WeekGrid', () => {
  it('expõe a grade com o texto de cada célula', () => {
    renderWithTheme(<WeekGrid rows={ROWS} dayLabels={['Seg', 'Ter']} />);
    expect(screen.getByRole('grid', { name: 'Escala semanal' })).toBeInTheDocument();
    expect(screen.getByRole('gridcell', { name: 'Ana, segunda: trabalho' })).toHaveTextContent(
      '8h24',
    );
    expect(screen.getByRole('gridcell', { name: 'Ana, terça: rotativa' })).toHaveAttribute(
      'data-kind',
      'restRotating',
    );
    expect(screen.getByRole('gridcell', { name: 'Bia, segunda: folga' })).toHaveTextContent(
      'Folga',
    );
  });

  it('move o foco com as setas', () => {
    renderWithTheme(<WeekGrid rows={ROWS} dayLabels={['Seg', 'Ter']} />);
    const first = screen.getByRole('gridcell', { name: 'Ana, segunda: trabalho' });
    const right = screen.getByRole('gridcell', { name: 'Ana, terça: rotativa' });
    const below = screen.getByRole('gridcell', { name: 'Bia, segunda: folga' });
    first.focus();
    fireEvent.keyDown(first, { key: 'ArrowRight' });
    expect(right).toHaveFocus();
    fireEvent.keyDown(right, { key: 'ArrowDown' });
    expect(screen.getByRole('gridcell', { name: 'Bia, terça: trabalho' })).toHaveFocus();
    fireEvent.keyDown(screen.getByRole('gridcell', { name: 'Bia, terça: trabalho' }), {
      key: 'ArrowLeft',
    });
    expect(below).toHaveFocus();
    fireEvent.keyDown(below, { key: 'ArrowUp' });
    expect(first).toHaveFocus();
  });

  it('traceja em âmbar só a folga rotativa', () => {
    renderWithTheme(<WeekGrid rows={ROWS} dayLabels={['Seg', 'Ter']} />);
    expect(screen.getByRole('gridcell', { name: 'Ana, terça: rotativa' })).toHaveStyle({
      borderTopStyle: 'dashed',
      borderTopColor: colorModes.light.amber,
    });
    expect(screen.getByRole('gridcell', { name: 'Ana, segunda: trabalho' })).toHaveStyle({
      borderTopStyle: 'solid',
      borderTopColor: colorModes.light.line,
    });
  });

  it('usa Seg a Dom quando a semana não traz rótulos', () => {
    renderWithTheme(<WeekGrid rows={ROWS} dayLabels={[]} />);
    for (const day of ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']) {
      expect(screen.getByRole('columnheader', { name: day })).toBeInTheDocument();
    }
  });

  it('ativa a célula de trabalho com clique', () => {
    const onActivate = vi.fn();
    renderWithTheme(<WeekGrid rows={ROWS} dayLabels={['Seg', 'Ter']} onActivate={onActivate} />);
    fireEvent.click(screen.getByRole('gridcell', { name: 'Bia, terça: trabalho' }));
    expect(onActivate).toHaveBeenCalledWith('2', 'tue');
  });
});
