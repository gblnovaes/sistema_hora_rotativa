import '@testing-library/jest-dom/vitest';
import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithTheme } from '@presentation/components/renderWithTheme';
import { colorModes } from '@presentation/theme/tokens';
import type { AccountDirectory } from './account';
import { AuthViewModel } from './AuthViewModel';
import { MemorySessionStore } from './sessionStore';
import { UsersPage } from './UsersPage';

const directory: AccountDirectory = {
  list: () => Promise.resolve([]),
  save: () => Promise.resolve(),
  remove: () => Promise.resolve(),
};

function accessPage(): AuthViewModel {
  const viewModel = new AuthViewModel(directory, new MemorySessionStore(), 1);
  viewModel.store.setState({
    ready: true,
    busy: false,
    error: null,
    session: { id: '1', login: 'master', name: 'Master', role: 'administrador' },
    accounts: [
      { id: '1', login: 'master', name: 'Master', role: 'administrador' },
      { id: '2', login: 'jordana', name: 'Jordana', role: 'administrador' },
      { id: '3', login: 'leiticia', name: 'Leiticia', role: 'rh' },
    ],
  });
  return viewModel;
}

describe('UsersPage', () => {
  it('mostra o aviso, o formulário e as três contas', () => {
    renderWithTheme(<UsersPage viewModel={accessPage()} />);
    expect(screen.getByRole('heading', { level: 1, name: 'Acesso' })).toBeInTheDocument();
    expect(
      screen.getByText('Gerencie quem pode entrar no Nexora e com qual permissão.'),
    ).toBeInTheDocument();
    expect(screen.getByText('Quem gerencia acessos')).toBeInTheDocument();
    expect(
      screen.getByText(/Só o master e a Jordana incluem, editam e removem/),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Novo acesso' })).toBeInTheDocument();
    expect(screen.getByLabelText('Nome')).toBeInTheDocument();
    expect(screen.getByLabelText('Login')).toBeInTheDocument();
    expect(screen.getByLabelText('Senha')).toBeInTheDocument();
    expect(screen.getByLabelText('Confirmar senha')).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Permissão' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Com acesso (3)' })).toBeInTheDocument();
    expect(screen.getAllByText('Administrador')).toHaveLength(2);
    expect(screen.getByText('RH')).toBeInTheDocument();
    expect(screen.getByText('M')).toBeInTheDocument();
  });

  it('marca a confirmação quando as senhas diferem', () => {
    renderWithTheme(<UsersPage viewModel={accessPage()} />);
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'abcdefgh' } });
    fireEvent.change(screen.getByLabelText('Confirmar senha'), { target: { value: 'ijklmnop' } });
    fireEvent.click(screen.getByRole('button', { name: 'Adicionar' }));
    expect(screen.getByRole('alert')).toHaveTextContent('A confirmação da senha não confere.');
    expect(screen.getByLabelText('Confirmar senha')).toHaveAttribute('aria-invalid', 'true');
  });

  it('impede remover a conta logada e as contas de administração', () => {
    renderWithTheme(<UsersPage viewModel={accessPage()} />);
    expect(screen.getByRole('button', { name: 'Remover master' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Remover jordana' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Remover master' })).toHaveAttribute(
      'title',
      'Conta de administração não pode ser removida',
    );
    expect(screen.getByRole('button', { name: 'Remover leiticia' })).toBeEnabled();
  });

  it('abre a edição com Salvar, Cancelar e a linha em destaque', () => {
    renderWithTheme(<UsersPage viewModel={accessPage()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Editar jordana' }));
    expect(screen.getByLabelText('Nome')).toHaveValue('Jordana');
    expect(screen.getByLabelText('Login')).toHaveValue('jordana');
    expect(screen.getByRole('button', { name: 'Salvar' })).toHaveClass('MuiButton-contained');
    expect(screen.getByRole('button', { name: 'Cancelar' })).toHaveClass('MuiButton-outlined');
    expect(screen.getByRole('row', { name: /Jordana/ })).toHaveStyle({
      backgroundColor: colorModes.light.primarySoft,
    });
  });
});
