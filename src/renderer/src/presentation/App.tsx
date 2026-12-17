import { useEffect, useMemo, useState } from 'react';
import { useStore } from 'zustand';
import { Box, CssBaseline, ThemeProvider, Typography } from '@mui/material';
import { DEBUG_MODE_STORAGE_KEY, isDiagnosticsVisible } from '@shared/debugMode';
import { selectEmployee, selectUnit } from '@presentation/layout/employeeSelection';
import { AuthViewModel } from './auth/AuthViewModel';
import { firstName } from './auth/displayName';
import { LocalStorageAccountDirectory } from './auth/LocalStorageAccountDirectory';
import { LoginPage } from './auth/LoginPage';
import { BrowserSessionStore } from './auth/sessionStore';
import { UsersPage } from './auth/UsersPage';
import { canManageAccess } from './auth/builtInAccounts';
import { DEFAULT_ITERATIONS } from './auth/passwordHash';
import { buildTheme } from './theme/theme';
import { AppShell, type PageKey } from './layout/AppShell';
import { WindowDragRegion } from './layout/WindowDragRegion';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { FeaturedEmployeesPage } from './pages/dashboard/FeaturedEmployeesPage';
import { EmployeesPage } from './employees/EmployeesPage';
import { UnitsPage } from './units/UnitsPage';
import { WeeklySchedulePage } from './schedule/WeeklySchedulePage';
import { RulesPage } from './rules/RulesPage';
import { BalancePage } from './balance/BalancePage';
import { ImportExportPage } from './spreadsheet/ImportExportPage';
import { DiagnosticsPage } from './diagnostics/DiagnosticsPage';

function readDebugPreference(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  return window.localStorage.getItem(DEBUG_MODE_STORAGE_KEY);
}

function allowedPage(page: PageKey, manageAccess: boolean, debug: boolean): PageKey {
  if ((page === 'diagnostics' && !debug) || (page === 'users' && !manageAccess)) {
    return 'dashboard';
  }
  return page;
}

export function App(): JSX.Element {
  const auth = useMemo(
    () =>
      new AuthViewModel(
        new LocalStorageAccountDirectory(window.localStorage),
        new BrowserSessionStore(window.sessionStorage),
        DEFAULT_ITERATIONS,
      ),
    [],
  );
  const ready = useStore(auth.store, (state) => state.ready);
  const session = useStore(auth.store, (state) => state.session);
  const [mode, setMode] = useState<'light' | 'dark'>('light');
  const [page, setPage] = useState<PageKey>('dashboard');
  const [debug, setDebug] = useState(() => isDiagnosticsVisible(readDebugPreference(), false));
  const theme = useMemo(() => buildTheme(mode), [mode]);

  useEffect(() => {
    void auth.load();
  }, [auth]);

  useEffect(() => {
    setPage('dashboard');
  }, [session?.id]);

  useEffect(() => {
    let active = true;
    const apply = (envEnabled: boolean): void => {
      if (active) {
        setDebug(isDiagnosticsVisible(readDebugPreference(), envEnabled));
      }
    };

    const readInfo = window.api?.getAppInfo();
    if (readInfo === undefined) {
      apply(false);
      return () => {
        active = false;
      };
    }

    readInfo.then((info) => apply(info.debug)).catch(() => apply(false));

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    void window.api?.setWindowChrome(mode);
  }, [mode]);

  const toggleMode = (): void => setMode((current) => (current === 'light' ? 'dark' : 'light'));
  const logout = (): void => {
    selectEmployee(null);
    selectUnit(null, null);
    auth.logout();
  };

  let body: JSX.Element;
  if (!ready || session === null) {
    body = ready ? <LoginPage viewModel={auth} /> : <Loading />;
  } else {
    const manageAccess = canManageAccess(session.login);
    const visiblePage = allowedPage(page, manageAccess, debug);
    const openSchedule = (): void => setPage('schedule');
    body = (
      <AppShell
        mode={mode}
        onToggleMode={toggleMode}
        activePage={visiblePage}
        onNavigate={(next) => {
          if (allowedPage(next, manageAccess, debug) !== next) {
            return;
          }
          setPage(next);
        }}
        debug={debug}
        manageAccess={manageAccess}
        user={session}
        onLogout={logout}
      >
        {visiblePage === 'dashboard' && (
          <DashboardPage
            viewerName={firstName(session.name)}
            onOpenSchedule={openSchedule}
            onOpenFeaturedEmployees={() => setPage('featuredEmployees')}
          />
        )}
        {visiblePage === 'featuredEmployees' && (
          <FeaturedEmployeesPage
            onBack={() => setPage('dashboard')}
            onOpenEmployee={(row) => {
              selectEmployee({
                registration: row.registration,
                name: row.name,
                unitId: row.unitId,
                unitName: row.unitLabel,
              });
              setPage('employees');
            }}
          />
        )}
        {visiblePage === 'schedule' && <WeeklySchedulePage />}
        {visiblePage === 'employees' && <EmployeesPage />}
        {visiblePage === 'users' && <UsersPage viewModel={auth} />}
        {visiblePage === 'units' && <UnitsPage />}
        {visiblePage === 'rules' && <RulesPage />}
        {visiblePage === 'balance' && <BalancePage />}
        {visiblePage === 'spreadsheet' && <ImportExportPage />}
        {visiblePage === 'diagnostics' && <DiagnosticsPage />}
      </AppShell>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <WindowDragRegion />
      {body}
    </ThemeProvider>
  );
}

function Loading(): JSX.Element {
  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
      <Typography>Carregando…</Typography>
    </Box>
  );
}
