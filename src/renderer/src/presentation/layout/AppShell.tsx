import { Fragment, type ReactNode } from 'react';
import {
  Avatar,
  Box,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ListSubheader,
  Tooltip,
  Typography,
  type SxProps,
  type Theme,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/GridView';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import ApartmentIcon from '@mui/icons-material/Apartment';
import GroupIcon from '@mui/icons-material/Group';
import RuleIcon from '@mui/icons-material/Rule';
import InsightsIcon from '@mui/icons-material/Insights';
import MonitorHeartIcon from '@mui/icons-material/MonitorHeart';
import SwapVertIcon from '@mui/icons-material/SwapVert';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import LogoutIcon from '@mui/icons-material/Logout';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import { IconButton } from '@mui/material';
import { BrandLogo } from '@presentation/components/BrandLogo';
import { typography } from '@presentation/theme/tokens';
import { roleLabel, type SessionUser } from '@presentation/auth/account';
import { initials } from '@presentation/auth/displayName';
import { EmployeeByUnitMenu } from './EmployeeByUnitMenu';

const SIDEBAR_WIDTH = 236;

export type PageKey =
  | 'dashboard'
  | 'featuredEmployees'
  | 'schedule'
  | 'employees'
  | 'users'
  | 'units'
  | 'rules'
  | 'balance'
  | 'spreadsheet'
  | 'diagnostics';

const navItems: {
  readonly label: string;
  readonly icon: ReactNode;
  readonly page: PageKey;
  readonly adminOnly?: boolean;
  readonly debugOnly?: boolean;
  readonly section?: 'Configurações';
}[] = [
  { label: 'Dashboard', icon: <DashboardIcon />, page: 'dashboard' },
  { label: 'Escala semanal', icon: <CalendarMonthIcon />, page: 'schedule' },
  { label: 'Colaboradores', icon: <GroupIcon />, page: 'employees' },
  { label: 'Unidades', icon: <ApartmentIcon />, page: 'units' },
  { label: 'Regras e cobertura', icon: <RuleIcon />, page: 'rules' },
  { label: 'Equilíbrio', icon: <InsightsIcon />, page: 'balance' },
  { label: 'Importar / Exportar', icon: <SwapVertIcon />, page: 'spreadsheet' },
  {
    label: 'Acesso',
    icon: <ManageAccountsIcon />,
    page: 'users',
    adminOnly: true,
    section: 'Configurações',
  },
  {
    label: 'Diagnóstico',
    icon: <MonitorHeartIcon />,
    page: 'diagnostics',
    debugOnly: true,
    section: 'Configurações',
  },
];

interface AppShellProps {
  readonly mode: 'light' | 'dark';
  readonly onToggleMode: () => void;
  readonly activePage: PageKey;
  readonly onNavigate: (page: PageKey) => void;
  /** Quando falso, o item Diagnóstico sai da navegação. */
  readonly debug: boolean;
  /** Master e Jordana. Os demais não veem o controle de acesso. */
  readonly manageAccess: boolean;
  readonly user: SessionUser;
  readonly onLogout: () => void;
  readonly children: ReactNode;
}

export function AppShell({
  mode,
  onToggleMode,
  activePage,
  onNavigate,
  debug,
  manageAccess,
  user,
  onLogout,
  children,
}: AppShellProps): JSX.Element {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Sidebar
        activePage={activePage}
        onNavigate={onNavigate}
        debug={debug}
        manageAccess={manageAccess}
        onLogout={onLogout}
      />
      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Topbar mode={mode} onToggleMode={onToggleMode} user={user} />
        <Box component="main" sx={{ p: 3, flex: 1 }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}

interface SidebarProps {
  readonly activePage: PageKey;
  readonly onNavigate: (page: PageKey) => void;
  readonly debug: boolean;
  readonly manageAccess: boolean;
  readonly onLogout: () => void;
}

function navItemSx(active: boolean): SxProps<Theme> {
  return (theme) => ({
    borderRadius: `${theme.nexora.radius.sm}px`,
    mb: 0.5,
    flex: '0 0 auto',
    color: active ? theme.palette.brand.onSidebarActive : theme.palette.brand.onSidebarMuted,
    bgcolor: active ? theme.palette.brand.sidebarActive : 'transparent',
    '&.Mui-selected': { bgcolor: theme.palette.brand.sidebarActive },
    '&.Mui-selected:hover': { bgcolor: theme.palette.brand.sidebarActive },
    '&:hover': {
      bgcolor: active ? theme.palette.brand.sidebarActive : theme.nexora.overlay.sidebarHover,
    },
  });
}

function Sidebar({
  activePage,
  onNavigate,
  debug,
  manageAccess,
  onLogout,
}: SidebarProps): JSX.Element {
  const items = navItems.filter((item) => {
    if (item.debugOnly === true && !debug) {
      return false;
    }
    if (item.adminOnly === true && !manageAccess) {
      return false;
    }
    return true;
  });
  return (
    <Box
      component="nav"
      sx={{
        width: SIDEBAR_WIDTH,
        flexShrink: 0,
        alignSelf: 'flex-start',
        position: 'sticky',
        top: 0,
        height: '100vh',
        overflow: 'hidden',
        bgcolor: (theme) => theme.palette.brand.sidebar,
        color: (theme) => theme.palette.brand.onSidebar,
        display: 'flex',
        flexDirection: 'column',
        px: 2,
        pb: 2,
        pt: (theme) => `calc(${theme.spacing(2)} + env(titlebar-area-height, 32px))`,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 1, py: 2 }}>
        <BrandLogo variant="mark" tone="reverse" height={32} />
        <Box>
          <Typography
            component="p"
            sx={(theme) => ({
              fontFamily: theme.nexora.displayFamily,
              fontWeight: theme.nexora.wordmarkWeight,
              letterSpacing: theme.nexora.letterSpacing.wordmark,
              lineHeight: 1.1,
              fontSize: theme.nexora.wordmarkSize,
            })}
          >
            NEXORA
          </Typography>
          <Typography
            component="p"
            sx={(theme) => ({
              mt: 0.25,
              fontSize: theme.nexora.eyebrow,
              letterSpacing: theme.nexora.letterSpacing.eyebrow,
              color: theme.palette.brand.onSidebarMuted,
              lineHeight: 1.2,
            })}
          >
            GESTÃO CORPORATIVA
          </Typography>
        </Box>
      </Box>

      <List sx={{ mt: 2, flex: 1, minHeight: 0, overflow: 'auto' }}>
        {items.map((item, index) => {
          const active =
            item.page === activePage ||
            (item.page === 'dashboard' && activePage === 'featuredEmployees');
          const section =
            item.section !== undefined && items[index - 1]?.section !== item.section
              ? item.section
              : null;
          return (
            <Fragment key={item.label}>
              {section !== null && (
                <ListSubheader
                  disableSticky
                  sx={(theme) => ({
                    bgcolor: 'transparent',
                    color: theme.palette.brand.onSidebarMuted,
                    fontSize: typography.scale.overline.fontSize,
                    fontWeight: typography.scale.overline.fontWeight,
                    letterSpacing: typography.scale.overline.letterSpacing,
                    lineHeight: `${typography.scale.overline.lineHeight}px`,
                    textTransform: 'uppercase',
                    px: 1,
                    pt: 2,
                  })}
                >
                  {section}
                </ListSubheader>
              )}
              <ListItemButton
                selected={active}
                onClick={() => onNavigate(item.page)}
                sx={navItemSx(active)}
              >
                <ListItemIcon sx={{ minWidth: 36, color: 'inherit' }}>{item.icon}</ListItemIcon>
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{ fontSize: 14, fontWeight: active ? 600 : 500 }}
                />
              </ListItemButton>
            </Fragment>
          );
        })}
      </List>

      <Box
        sx={{
          mt: 1,
          pt: 1,
          borderTop: (theme) => `1px solid ${theme.nexora.overlay.sidebarLine}`,
        }}
      >
        <ListItemButton sx={navItemSx(false)} onClick={onLogout} aria-label="Sair da conta">
          <ListItemIcon sx={{ minWidth: 36, color: 'inherit' }}>
            <LogoutIcon />
          </ListItemIcon>
          <ListItemText primary="Sair" primaryTypographyProps={{ fontSize: 14, fontWeight: 500 }} />
        </ListItemButton>
      </Box>
    </Box>
  );
}

interface TopbarProps {
  readonly mode: 'light' | 'dark';
  readonly onToggleMode: () => void;
  readonly user: SessionUser;
}

function Topbar({ mode, onToggleMode, user }: TopbarProps): JSX.Element {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        pl: 3,
        pt: (theme) => `calc(${theme.spacing(2)} + env(titlebar-area-height, 32px))`,
        pr: (theme) =>
          `calc(${theme.spacing(3)} + 100vw - env(titlebar-area-x, 0px) - env(titlebar-area-width, 100vw))`,
        pb: 2,
        minWidth: 0,
      }}
    >
      <EmployeeByUnitMenu />

      <Box sx={{ flex: 1 }} />

      <Tooltip title={mode === 'light' ? 'Tema escuro' : 'Tema claro'}>
        <IconButton onClick={onToggleMode} aria-label="Alternar tema">
          {mode === 'light' ? <DarkModeIcon /> : <LightModeIcon />}
        </IconButton>
      </Tooltip>
      <IconButton aria-label="Notificações">
        <NotificationsNoneIcon />
      </IconButton>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
        <Avatar
          sx={{
            width: 34,
            height: 34,
            bgcolor: (theme) => theme.palette.primary.light,
            color: (theme) => theme.palette.primary.dark,
            fontSize: 14,
          }}
        >
          {initials(user.name)}
        </Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Typography noWrap sx={{ fontSize: 14, fontWeight: 600, lineHeight: 1.2, maxWidth: 180 }}>
            {user.name}
          </Typography>
          <Typography sx={{ fontSize: 12, color: 'text.secondary', lineHeight: 1.2 }}>
            {roleLabel(user.role)}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
