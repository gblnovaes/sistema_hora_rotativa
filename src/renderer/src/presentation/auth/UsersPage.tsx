import { useState } from 'react';
import { useStore } from 'zustand';
import {
  Alert,
  Box,
  Button,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { SurfaceCard } from '@presentation/components/SurfaceCard';
import { SectionHeader } from '@presentation/components/SectionHeader';
import type { AuthViewModel } from './AuthViewModel';
import { roleLabel, type AccountRole, type PublicAccount } from './account';
import { canManageAccess } from './builtInAccounts';
import { PasswordField } from './PasswordField';

interface UserForm {
  readonly id: string | null;
  readonly name: string;
  readonly login: string;
  readonly password: string;
  readonly confirm: string;
  readonly role: AccountRole;
}

const EMPTY_FORM: UserForm = {
  id: null,
  name: '',
  login: '',
  password: '',
  confirm: '',
  role: 'rh',
};

interface UsersPageProps {
  readonly viewModel: AuthViewModel;
}

export function UsersPage({ viewModel }: UsersPageProps): JSX.Element {
  const accounts = useStore(viewModel.store, (state) => state.accounts);
  const error = useStore(viewModel.store, (state) => state.error);
  const sessionId = useStore(viewModel.store, (state) => state.session?.id ?? null);
  const [form, setForm] = useState<UserForm>(EMPTY_FORM);
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const editing = form.id !== null;
  const message = localError ?? error;

  const submit = async (): Promise<void> => {
    setLocalError(null);
    viewModel.dismissError();
    const passwordChanged = form.password.length > 0 || form.confirm.length > 0;
    if ((form.id === null || passwordChanged) && form.password !== form.confirm) {
      setLocalError('A confirmação da senha não confere.');
      return;
    }
    await viewModel.saveAccount({
      id: form.id,
      name: form.name,
      login: form.login,
      password: form.password,
      role: form.role,
    });
    if (viewModel.store.getState().error === null) {
      setForm(EMPTY_FORM);
      setShowPassword(false);
    }
  };

  const edit = (account: PublicAccount): void => {
    setLocalError(null);
    viewModel.dismissError();
    setForm({
      id: account.id,
      name: account.name,
      login: account.login,
      password: '',
      confirm: '',
      role: account.role,
    });
  };

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h2" component="h2">
          Acesso
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Só o master e a Jordana incluem, editam e removem quem entra. Os demais usam a plataforma
          e não criam usuário.
        </Typography>
      </Box>

      <SurfaceCard>
        <SectionHeader title={editing ? 'Editar acesso' : 'Novo acesso'} />
        {message !== null && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {message}
          </Alert>
        )}
        <Box
          component="form"
          onSubmit={(event) => {
            event.preventDefault();
            void submit();
          }}
          sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'flex-start' }}
        >
          <TextField
            label="Nome"
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            sx={{ flex: 1, minWidth: 200 }}
          />
          <TextField
            label="Login"
            value={form.login}
            disabled={editing && canManageAccess(form.login)}
            onChange={(event) => setForm({ ...form, login: event.target.value })}
            sx={{ width: 180 }}
          />
          <Box sx={{ flexBasis: '100%', display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <Box sx={{ flex: 1, minWidth: 200 }}>
              <PasswordField
                label={editing ? 'Nova senha' : 'Senha'}
                value={form.password}
                autoComplete="new-password"
                show={showPassword}
                onToggle={() => setShowPassword((current) => !current)}
                onChange={(password) => setForm({ ...form, password })}
                {...(editing ? { helperText: 'Em branco mantém a senha atual.' } : {})}
              />
            </Box>
            <TextField
              label="Confirmar senha"
              type={showPassword ? 'text' : 'password'}
              value={form.confirm}
              autoComplete="new-password"
              onChange={(event) => setForm({ ...form, confirm: event.target.value })}
              sx={{ flex: 1, minWidth: 200 }}
            />
          </Box>
          <Button type="submit" variant="contained">
            {editing ? 'Salvar' : 'Adicionar'}
          </Button>
          {editing && (
            <Button
              onClick={() => {
                setForm(EMPTY_FORM);
                setLocalError(null);
                viewModel.dismissError();
              }}
            >
              Cancelar
            </Button>
          )}
        </Box>
      </SurfaceCard>

      <SurfaceCard>
        <SectionHeader title={`Com acesso (${accounts.length})`} />
        <Table size="small" aria-label="Pessoas com acesso">
          <TableHead>
            <TableRow>
              <TableCell>Nome</TableCell>
              <TableCell>Login</TableCell>
              <TableCell>Permissão</TableCell>
              <TableCell align="right">Ações</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {accounts.map((account) => (
              <TableRow key={account.id} hover selected={account.id === form.id}>
                <TableCell>{account.name}</TableCell>
                <TableCell>{account.login}</TableCell>
                <TableCell>{roleLabel(account.role)}</TableCell>
                <TableCell align="right">
                  <IconButton
                    size="small"
                    aria-label={`Editar ${account.login}`}
                    onClick={() => edit(account)}
                  >
                    <EditIcon fontSize="small" />
                  </IconButton>
                  <IconButton
                    size="small"
                    aria-label={`Remover ${account.login}`}
                    disabled={account.id === sessionId || canManageAccess(account.login)}
                    onClick={() => void viewModel.remove(account.id)}
                  >
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </SurfaceCard>
    </Stack>
  );
}
