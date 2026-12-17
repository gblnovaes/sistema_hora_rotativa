import { useState } from 'react';
import { useStore } from 'zustand';
import {
  Alert,
  AlertTitle,
  Avatar,
  Box,
  Button,
  Grid,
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
import type { Theme } from '@mui/material/styles';
import type { SystemStyleObject } from '@mui/system';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditIcon from '@mui/icons-material/Edit';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import { SectionHeader } from '@presentation/components/SectionHeader';
import { StatusBadge } from '@presentation/components/StatusBadge';
import { SurfaceCard } from '@presentation/components/SurfaceCard';
import { typography } from '@presentation/theme/tokens';
import type { AuthViewModel } from './AuthViewModel';
import { roleLabel, type AccountRole, type PublicAccount } from './account';
import { canManageAccess } from './builtInAccounts';
import { initials } from './displayName';
import { PasswordField } from './PasswordField';

const CONFIRM_MISMATCH = 'A confirmação da senha não confere.';

/** Rótulo acima do campo, fora do entalhe da borda. */
function stackedField(theme: Theme): SystemStyleObject<Theme> {
  return {
    '& .MuiInputLabel-root': {
      position: 'static',
      transform: 'none',
      marginBottom: theme.spacing(0.5),
    },
    '& .MuiInputLabel-root.Mui-focused': {
      transform: 'none',
    },
    '& .MuiOutlinedInput-notchedOutline legend': {
      display: 'none',
    },
  };
}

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
  const confirmInvalid = localError === CONFIRM_MISMATCH;

  const submit = async (): Promise<void> => {
    setLocalError(null);
    viewModel.dismissError();
    const passwordChanged = form.password.length > 0 || form.confirm.length > 0;
    if ((form.id === null || passwordChanged) && form.password !== form.confirm) {
      setLocalError(CONFIRM_MISMATCH);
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

  const cancel = (): void => {
    setForm(EMPTY_FORM);
    setLocalError(null);
    setShowPassword(false);
    viewModel.dismissError();
  };

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h1" component="h1">
          Acesso
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Gerencie quem pode entrar no Nexora e com qual permissão.
        </Typography>
      </Box>

      <Alert severity="info" role="status" icon={<LockOutlinedIcon fontSize="small" />}>
        <AlertTitle>Quem gerencia acessos</AlertTitle>
        Só o master e a Jordana incluem, editam e removem quem entra. Os demais usam a plataforma e
        não criam usuário.
      </Alert>

      <SurfaceCard>
        <SectionHeader title={editing ? 'Editar acesso' : 'Novo acesso'} />
        {message !== null && (
          <Alert severity="error" role="alert" sx={{ mb: 2 }}>
            {message}
          </Alert>
        )}
        <Box
          component="form"
          onSubmit={(event) => {
            event.preventDefault();
            void submit();
          }}
        >
          <Grid container spacing={2}>
            <Grid item xs={8}>
              <TextField
                label="Nome"
                value={form.name}
                size="small"
                fullWidth
                InputLabelProps={{ shrink: true }}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                sx={stackedField}
              />
            </Grid>
            <Grid item xs={4}>
              <TextField
                label="Login"
                value={form.login}
                size="small"
                fullWidth
                disabled={editing && canManageAccess(form.login)}
                InputLabelProps={{ shrink: true }}
                onChange={(event) => setForm({ ...form, login: event.target.value })}
                sx={stackedField}
              />
            </Grid>
            <Grid item xs={6}>
              <PasswordField
                label="Senha"
                value={form.password}
                autoComplete="new-password"
                show={showPassword}
                sx={stackedField}
                onToggle={() => setShowPassword((current) => !current)}
                onChange={(password) => setForm({ ...form, password })}
                {...(editing ? { helperText: 'Em branco mantém a senha atual.' } : {})}
              />
            </Grid>
            <Grid item xs={6}>
              <PasswordField
                label="Confirmar senha"
                value={form.confirm}
                autoComplete="new-password"
                show={showPassword}
                error={confirmInvalid}
                sx={stackedField}
                onToggle={() => setShowPassword((current) => !current)}
                onChange={(confirm) => setForm({ ...form, confirm })}
              />
            </Grid>
          </Grid>
          <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
            <Button type="submit" variant="contained">
              {editing ? 'Salvar' : 'Adicionar'}
            </Button>
            {editing && (
              <Button type="button" variant="outlined" onClick={cancel}>
                Cancelar
              </Button>
            )}
          </Stack>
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
            {accounts.map((account) => {
              const editingRow = account.id === form.id;
              const removeLocked = account.id === sessionId || canManageAccess(account.login);
              const administrator = account.role === 'administrador';
              return (
                <TableRow
                  key={account.id}
                  hover
                  selected={editingRow}
                  {...(editingRow
                    ? {
                        sx: {
                          bgcolor: 'primary.light',
                          '&.Mui-selected': { bgcolor: 'primary.light' },
                          '&.Mui-selected:hover': { bgcolor: 'primary.light' },
                        },
                      }
                    : {})}
                >
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Avatar
                        sx={(theme) => ({
                          width: theme.spacing(4),
                          height: theme.spacing(4),
                          bgcolor: 'primary.light',
                          color: 'primary.dark',
                          fontSize: typography.scale.caption.fontSize,
                          fontWeight: typography.scale.bodyStrong.fontWeight,
                        })}
                      >
                        {initials(account.name)}
                      </Avatar>
                      {account.name}
                    </Box>
                  </TableCell>
                  <TableCell>{account.login}</TableCell>
                  <TableCell>
                    <StatusBadge
                      tone={administrator ? 'info' : 'neutral'}
                      label={roleLabel(account.role)}
                      icon={
                        administrator ? (
                          <ShieldOutlinedIcon fontSize="small" />
                        ) : (
                          <PersonOutlineIcon fontSize="small" />
                        )
                      }
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                      <IconButton
                        size="small"
                        aria-label={`Editar ${account.login}`}
                        onClick={() => edit(account)}
                        sx={(theme) => ({ borderRadius: `${theme.nexora.radius.pill}px` })}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        aria-label={`Remover ${account.login}`}
                        disabled={removeLocked}
                        title={
                          canManageAccess(account.login)
                            ? 'Conta de administração não pode ser removida'
                            : undefined
                        }
                        onClick={() => void viewModel.remove(account.id)}
                        sx={(theme) => ({ borderRadius: `${theme.nexora.radius.pill}px` })}
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </SurfaceCard>
    </Stack>
  );
}
