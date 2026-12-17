import '@testing-library/jest-dom/vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Unit } from '@domain/scheduling/Unit';
import type { EmployeeDirectory, EmployeeRecord } from '@presentation/employees/employeeDirectory';
import { employeeSelection } from '@presentation/layout/employeeSelection';
import { renderWithTheme } from '@presentation/components/renderWithTheme';
import type { FileSaver } from '@presentation/spreadsheet/fileSaver';
import { BUILTIN_UNITS, type UnitCatalog } from '@presentation/units/unitCatalog';
import { FeaturedEmployeesPage } from './FeaturedEmployeesPage';
import { FeaturedEmployeesViewModel } from './FeaturedEmployeesViewModel';

const saver: FileSaver = { save: () => undefined };
const catalog: UnitCatalog = {
  list: () => Promise.resolve(BUILTIN_UNITS),
  add: () => Promise.resolve(),
  rename: () => Promise.resolve(),
  remove: () => Promise.resolve(),
};

function directory(records: readonly EmployeeRecord[]): EmployeeDirectory {
  return {
    list: () => Promise.resolve(records),
    save: () => Promise.resolve(),
    remove: () => Promise.resolve(),
  };
}

function people(count: number): EmployeeRecord[] {
  return Array.from({ length: count }, (_, index) => ({
    registration: String(index + 1).padStart(4, '0'),
    name: `Pessoa ${String(index + 1).padStart(2, '0')}`,
    unit: Unit.Mooca,
  }));
}

describe('FeaturedEmployeesPage', () => {
  beforeEach(() => {
    employeeSelection.setState({ employee: null, unitId: null, unitName: null });
  });

  it('mostra 10 linhas e troca de página', async () => {
    const viewModel = new FeaturedEmployeesViewModel(directory(people(12)), catalog, saver);
    renderWithTheme(
      <FeaturedEmployeesPage
        viewModel={viewModel}
        onBack={() => undefined}
        onOpenEmployee={() => undefined}
      />,
    );

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Colaboradores em destaque' }),
    ).toBeInTheDocument();
    const table = await screen.findByRole('table', { name: 'Colaboradores em destaque' });
    expect(within(table).getAllByRole('row')).toHaveLength(11);
    expect(screen.getByText('Mostrando 1–10 de 12')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Página 1' })).toHaveAttribute(
      'aria-current',
      'page',
    );

    fireEvent.click(screen.getByRole('button', { name: 'Próxima página' }));

    expect(await screen.findByText('Pessoa 11')).toBeInTheDocument();
    expect(screen.queryByText('Pessoa 01')).not.toBeInTheDocument();
    expect(screen.getByText('Mostrando 11–12 de 12')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Página 2' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('mostra o vazio e limpa os filtros', async () => {
    const viewModel = new FeaturedEmployeesViewModel(directory(people(2)), catalog, saver);
    renderWithTheme(
      <FeaturedEmployeesPage
        viewModel={viewModel}
        onBack={() => undefined}
        onOpenEmployee={() => undefined}
      />,
    );
    await screen.findByText('Pessoa 01');

    fireEvent.change(screen.getByRole('textbox', { name: 'Buscar por nome ou matrícula' }), {
      target: { value: 'ninguém' },
    });

    expect(await screen.findByText('Nenhum colaborador encontrado')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }));
    expect(await screen.findByText('Pessoa 01')).toBeInTheDocument();
  });

  it('abre o colaborador com Enter', async () => {
    const onOpenEmployee = vi.fn();
    const viewModel = new FeaturedEmployeesViewModel(directory(people(1)), catalog, saver);
    renderWithTheme(
      <FeaturedEmployeesPage
        viewModel={viewModel}
        onBack={() => undefined}
        onOpenEmployee={onOpenEmployee}
      />,
    );

    const row = await screen.findByRole('row', { name: /Pessoa 01/ });
    fireEvent.keyDown(row, { key: 'Enter' });

    expect(onOpenEmployee).toHaveBeenCalledWith(
      expect.objectContaining({ registration: '0001', name: 'Pessoa 01' }),
    );
  });
});
