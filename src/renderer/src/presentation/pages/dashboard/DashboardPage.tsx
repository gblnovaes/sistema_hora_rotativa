import { useEffect, useMemo } from 'react';
import { useStore } from 'zustand';
import { Box, Link, Stack, Typography } from '@mui/material';
import { SurfaceCard } from '@presentation/components/SurfaceCard';
import { SectionHeader } from '@presentation/components/SectionHeader';
import { typography } from '@presentation/theme/tokens';
import { LocalStorageEmployeeDirectory } from '@presentation/employees/LocalStorageEmployeeDirectory';
import { employeeSelection } from '@presentation/layout/employeeSelection';
import { LocalStorageCoverageSettings } from '@presentation/rules/LocalStorageCoverageSettings';
import { LocalScheduleGateway } from '@presentation/schedule/LocalScheduleGateway';
import { LocalStorageScheduleStore } from '@presentation/schedule/LocalStorageScheduleStore';
import { LocalStorageUnitCatalog } from '@presentation/units/LocalStorageUnitCatalog';
import { dashboardMock } from './dashboardViewData';
import { DashboardViewModel } from './DashboardViewModel';
import { GreetingCard } from './GreetingCard';
import { KpiTiles } from './KpiTiles';
import { CoverageBarChart } from './CoverageBarChart';
import { CoverageRings } from './CoverageRings';
import { AgendaPanel } from './AgendaPanel';
import { EmployeeList } from './EmployeeList';
import { PendingPanel } from './PendingPanel';

function SeeAll({ onClick }: { readonly onClick?: () => void }): JSX.Element {
  return (
    <Link
      component="button"
      underline="hover"
      sx={{ fontSize: typography.sizes.xs, color: 'primary.main' }}
      {...(onClick !== undefined ? { onClick } : {})}
    >
      Ver tudo
    </Link>
  );
}

interface DashboardPageProps {
  readonly viewerName: string;
  readonly onOpenSchedule: () => void;
  readonly onOpenFeaturedEmployees: () => void;
}

export function DashboardPage({
  viewerName,
  onOpenSchedule,
  onOpenFeaturedEmployees,
}: DashboardPageProps): JSX.Element {
  const viewModel = useMemo(() => {
    const storage = window.localStorage;
    const directory = new LocalStorageEmployeeDirectory(storage);
    const coverage = new LocalStorageCoverageSettings(storage);
    return new DashboardViewModel(
      directory,
      new LocalStorageUnitCatalog(storage),
      () => dashboardMock,
      coverage,
      new LocalScheduleGateway(directory, coverage, new LocalStorageScheduleStore(storage)),
    );
  }, []);
  const unitId = useStore(employeeSelection, (state) => state.unitId);
  const unitLabel = useStore(employeeSelection, (state) => state.unitName);
  useEffect(() => {
    void viewModel.initialize();
  }, [viewModel]);
  useEffect(() => {
    viewModel.setUnit(unitId, unitLabel);
  }, [viewModel, unitId, unitLabel]);
  const data = useStore(viewModel.store, (state) => state.data);

  if (!data) {
    return <Typography>Carregando…</Typography>;
  }

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' },
        gap: 3,
        alignItems: 'start',
      }}
    >
      <Stack spacing={3}>
        <GreetingCard
          name={viewerName}
          summary={data.summary}
          actionLabel="Gerar escala da semana"
          onOpenSchedule={onOpenSchedule}
        />
        <KpiTiles tiles={data.kpis} />

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1.4fr 1fr' },
            gap: 3,
            alignItems: 'start',
          }}
        >
          <SurfaceCard>
            <SectionHeader title="Cobertura por dia" action={<DayFilter />} />
            <CoverageBarChart bars={data.coverageByDay} />
          </SurfaceCard>
          <SurfaceCard>
            <SectionHeader title="Cobertura vs. mínimo" />
            <CoverageRings rings={data.coverageRings} />
          </SurfaceCard>
        </Box>

        <SurfaceCard>
          <SectionHeader
            title="Colaboradores em destaque"
            action={<SeeAll onClick={onOpenFeaturedEmployees} />}
          />
          <EmployeeList employees={data.employees} />
        </SurfaceCard>
      </Stack>

      <Stack spacing={3}>
        <SurfaceCard>
          <SectionHeader title="Folgas da semana" action={<SeeAll />} />
          <AgendaPanel items={data.agenda} />
        </SurfaceCard>
        <SurfaceCard>
          <SectionHeader title="Pendências" action={<SeeAll />} />
          <PendingPanel items={data.pending} />
        </SurfaceCard>
      </Stack>
    </Box>
  );
}

function DayFilter(): JSX.Element {
  return (
    <Box
      sx={{
        fontSize: 12,
        color: 'text.secondary',
        border: 1,
        borderColor: 'divider',
        borderRadius: 999,
        px: 1.5,
        py: 0.25,
      }}
    >
      Esta semana
    </Box>
  );
}
