import '@testing-library/jest-dom/vitest';
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithTheme } from '@presentation/components/renderWithTheme';
import { AppShell } from './AppShell';

const user = { id: '1', login: 'master', name: 'Master', role: 'administrador' } as const;

function shell(manageAccess: boolean): void {
  renderWithTheme(
    <AppShell
      mode="light"
      onToggleMode={() => undefined}
      activePage="dashboard"
      onNavigate={() => undefined}
      debug={false}
      manageAccess={manageAccess}
      user={user}
      onLogout={() => undefined}
    >
      <p>Painel</p>
    </AppShell>,
  );
}

describe('AppShell', () => {
  it('coloca Acesso na seção Configurações quando a pessoa pode gerir acessos', () => {
    shell(true);
    expect(screen.getByText('Configurações')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Acesso' })).toBeInTheDocument();
  });

  it('esconde Acesso de quem não gere acessos', () => {
    shell(false);
    expect(screen.queryByRole('button', { name: 'Acesso' })).not.toBeInTheDocument();
    expect(screen.queryByText('Configurações')).not.toBeInTheDocument();
  });
});
