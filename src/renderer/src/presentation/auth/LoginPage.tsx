import { useState } from 'react';
import { useStore } from 'zustand';
import { Alert, Box, Button, TextField, Typography } from '@mui/material';
import { palette } from '@presentation/theme/tokens';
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
        placeItems: 'center',
        px: 2,
        py: 4,
        bgcolor: palette.brand.sidebar,
      }}
    >
      <Box
        component="form"
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
        sx={{
          width: '100%',
          maxWidth: 440,
          borderRadius: 2.5,
          overflow: 'hidden',
          bgcolor: 'background.paper',
          boxShadow: '0 18px 50px rgba(20, 28, 68, 0.28)',
        }}
      >
        <Box
          sx={{
            px: 4,
            py: 3.5,
            color: palette.brand.onSidebar,
            background: `linear-gradient(120deg, ${palette.primary.main} 0%, ${palette.primary.dark} 100%)`,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: 1.5,
                bgcolor: '#ffffff',
                color: palette.primary.dark,
                display: 'grid',
                placeItems: 'center',
                fontWeight: 800,
              }}
            >
              N
            </Box>
            <Typography sx={{ fontWeight: 700, fontSize: 18, color: 'inherit' }}>Nexora</Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, p: 4 }}>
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
