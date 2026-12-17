import { useState } from 'react';
import { useStore } from 'zustand';
import {
  Alert,
  Box,
  Button,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
} from '@mui/material';
import type { Theme } from '@mui/material/styles';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import { BrandLogo } from '@presentation/components/BrandLogo';
import type { AuthViewModel } from './AuthViewModel';

interface LoginPageProps {
  readonly viewModel: AuthViewModel;
}

const MOSAIC_ROWS = [
  ['light', 'cell', 'cell', 'cell'],
  ['cell', 'light', 'cell', 'accent'],
  ['cell', 'cell', 'light', 'cell'],
  ['accent', 'cell', 'cell', 'light'],
] as const;

type MosaicTone = (typeof MOSAIC_ROWS)[number][number];

function mosaicColor(theme: Theme, tone: MosaicTone): string {
  if (tone === 'light') {
    return theme.palette.brand.sidebarActive;
  }
  if (tone === 'accent') {
    return theme.palette.amber.main;
  }
  return theme.palette.primary.dark;
}

function ScheduleMosaic(): JSX.Element {
  return (
    <Box
      aria-hidden
      sx={{
        display: 'grid',
        gridTemplateColumns: (theme) => `repeat(4, ${theme.spacing(5)})`,
        gap: 1,
      }}
    >
      {MOSAIC_ROWS.map((row, rowIndex) =>
        row.map((tone, columnIndex) => (
          <Box
            key={`${rowIndex}-${columnIndex}`}
            sx={(theme) => ({
              width: theme.spacing(5),
              height: theme.spacing(5),
              borderRadius: `${theme.nexora.radius.sm}px`,
              bgcolor: mosaicColor(theme, tone),
            })}
          />
        )),
      )}
    </Box>
  );
}

function FieldLabel({
  htmlFor,
  children,
}: {
  readonly htmlFor: string;
  readonly children: string;
}): JSX.Element {
  return (
    <Typography
      component="label"
      htmlFor={htmlFor}
      variant="body2"
      sx={{ display: 'block', mb: 1, color: 'text.secondary' }}
    >
      {children}
    </Typography>
  );
}

const fieldSx = {
  '& .MuiOutlinedInput-root': {
    bgcolor: 'background.paper',
    borderRadius: (theme: Theme) => `${theme.nexora.radius.sm}px`,
  },
  '& .MuiOutlinedInput-input': {
    py: 1.5,
    px: 1.5,
  },
} as const;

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
        gridTemplateColumns: { xs: '1fr', md: 'minmax(340px, 41%) 1fr' },
      }}
    >
      <Box
        sx={(theme) => ({
          display: 'flex',
          justifyContent: 'center',
          minHeight: { xs: 'auto', md: '100vh' },
          px: { xs: 3, md: 4 },
          pt: `calc(${theme.spacing(3)} + env(titlebar-area-height, 0px))`,
          pb: 3,
          bgcolor: theme.palette.brand.sidebar,
          color: theme.palette.brand.onSidebar,
        })}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            width: '100%',
            maxWidth: 340,
            minWidth: 0,
          }}
        >
          <BrandLogo variant="horizontal" tone="reverse" height={32} />
          <Box
            sx={{
              flex: { xs: '0 0 auto', md: 1 },
              display: 'flex',
              flexDirection: 'column',
              justifyContent: { xs: 'flex-start', md: 'center' },
              alignItems: 'stretch',
              width: '100%',
              py: { xs: 4, md: 0 },
            }}
          >
            <ScheduleMosaic />
            <Typography variant="display" component="p" sx={{ mt: 6, mb: 2 }}>
              Folgas justas, escala
              <br />
              sem planilha.
            </Typography>
            <Typography variant="body2" component="p" sx={{ color: 'brand.onSidebarMuted' }}>
              Distribua as folgas semanais, respeite as regras de escala e acompanhe a cobertura em
              um só lugar.
            </Typography>
          </Box>
          <Typography variant="caption" component="p" sx={{ color: 'brand.onSidebarMuted' }}>
            Versão 0.1.0
          </Typography>
        </Box>
      </Box>

      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: { xs: 'auto', md: '100vh' },
          px: 3,
          py: { xs: 5, md: 4 },
          bgcolor: 'background.default',
        }}
      >
        <Box
          component="form"
          onSubmit={(event) => {
            event.preventDefault();
            void submit();
          }}
          sx={{ width: '100%', maxWidth: 320, display: 'flex', flexDirection: 'column' }}
        >
          {error !== null && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          <Typography variant="h1" component="h1">
            Entrar
          </Typography>
          <Typography variant="body2" component="p" sx={{ mt: 1, mb: 3, color: 'text.secondary' }}>
            Use sua conta de gestor para acessar a escala.
          </Typography>
          <FieldLabel htmlFor="login-usuario">Usuário</FieldLabel>
          <TextField
            id="login-usuario"
            value={login}
            hiddenLabel
            size="small"
            autoFocus
            autoComplete="username"
            fullWidth
            onChange={(event) => setLogin(event.target.value)}
            sx={fieldSx}
          />
          <Box sx={{ mt: 2 }}>
            <FieldLabel htmlFor="login-senha">Senha</FieldLabel>
            <TextField
              id="login-senha"
              type={showPassword ? 'text' : 'password'}
              value={password}
              hiddenLabel
              size="small"
              autoComplete="current-password"
              fullWidth
              onChange={(event) => setPassword(event.target.value)}
              sx={fieldSx}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      type="button"
                      size="small"
                      edge="end"
                      aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                      aria-pressed={showPassword}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => setShowPassword((current) => !current)}
                      sx={{ color: 'text.secondary' }}
                    >
                      {showPassword ? (
                        <VisibilityOffIcon fontSize="small" />
                      ) : (
                        <VisibilityIcon fontSize="small" />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </Box>
          <Typography variant="caption" component="p" sx={{ mt: 1, mb: 2, color: 'text.disabled' }}>
            Mínimo de 8 caracteres.
          </Typography>
          <Button type="submit" variant="contained" fullWidth disableElevation disabled={busy}>
            {busy ? 'Aguarde…' : 'Entrar'}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
