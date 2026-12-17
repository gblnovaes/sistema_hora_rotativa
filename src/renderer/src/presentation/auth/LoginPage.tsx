import { useState } from 'react';
import { useStore } from 'zustand';
import { Alert, Box, Button, TextField, Typography } from '@mui/material';
import { BrandLogo } from '@presentation/components/BrandLogo';
import type { AuthViewModel } from './AuthViewModel';
import { PasswordField } from './PasswordField';

interface LoginPageProps {
  readonly viewModel: AuthViewModel;
}

export function LoginPage({ viewModel }: LoginPageProps): JSX.Element {
  const error = useStore(viewModel.store, (state) => state.error);
  const busy = useStore(viewModel.store, (state) => state.busy);
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const submit = async (): Promise<void> => {
    viewModel.dismissError();
    await viewModel.login(login, password);
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
      }}
    >
      <Box
        sx={(theme) => ({
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 3,
          px: { xs: 3, md: 6 },
          py: { xs: 4, md: 6 },
          bgcolor: theme.palette.brand.sidebar,
          color: theme.palette.brand.onSidebar,
        })}
      >
        <BrandLogo variant="horizontal" tone="reverse" height={48} />
        <Typography
          component="p"
          sx={(theme) => ({
            maxWidth: 360,
            fontFamily: theme.nexora.displayFamily,
            fontWeight: 700,
            fontSize: theme.typography.pxToRem(24),
            lineHeight: 1.25,
          })}
        >
          Folgas justas, escala sem planilha.
        </Typography>
      </Box>

      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          px: 3,
          py: 4,
          bgcolor: 'background.default',
        }}
      >
        <Box
          component="form"
          onSubmit={(event) => {
            event.preventDefault();
            void submit();
          }}
          sx={(theme) => ({
            width: '100%',
            maxWidth: 400,
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            p: 4,
            bgcolor: 'background.paper',
            borderRadius: `${theme.nexora.radius.md}px`,
            boxShadow: theme.nexora.shadow.login,
          })}
        >
          {error !== null && <Alert severity="error">{error}</Alert>}
          <TextField
            label="Login"
            value={login}
            autoFocus
            autoComplete="username"
            onChange={(event) => setLogin(event.target.value)}
            fullWidth
          />
          <PasswordField
            label="Senha"
            value={password}
            autoComplete="current-password"
            show={showPassword}
            onToggle={() => setShowPassword((current) => !current)}
            onChange={setPassword}
          />
          <Button type="submit" variant="contained" size="large" disabled={busy}>
            {busy ? 'Aguarde…' : 'Entrar'}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
