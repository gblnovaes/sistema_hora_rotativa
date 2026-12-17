import type { AccountRole } from './account';

/** Contas que já nascem com a plataforma. A senha só é usada para criar a conta se ela ainda não existe. */
export interface BuiltInAccount {
  readonly login: string;
  readonly name: string;
  readonly password: string;
  readonly role: AccountRole;
}

export const BUILT_IN_ACCOUNTS: readonly BuiltInAccount[] = [
  { login: 'master', name: 'Master', password: 'maste@123', role: 'administrador' },
  { login: 'jordana', name: 'Jordana', password: 'jordan@123', role: 'administrador' },
  { login: 'leiticia', name: 'Leiticia', password: 'rh@2070', role: 'rh' },
];

/** Só estes logins incluem, editam e removem quem entra. */
export function canManageAccess(login: string): boolean {
  return login === 'master' || login === 'jordana';
}
