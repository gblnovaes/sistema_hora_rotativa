import { useEffect, useMemo, useState } from 'react';
import { useStore } from 'zustand';
import { Alert, Box, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { WEEK_DAYS, WeekDay } from '@domain/scheduling/WeekDay';
import { HeatmapEquilibrio } from '@presentation/components/HeatmapEquilibrio';
import { heatLevel } from '@presentation/components/heatLevel';
import { SectionHeader } from '@presentation/components/SectionHeader';
import { SurfaceCard } from '@presentation/components/SurfaceCard';
import { LocalStorageEmployeeDirectory } from '@presentation/employees/LocalStorageEmployeeDirectory';
import { LocalStorageCoverageSettings } from '@presentation/rules/LocalStorageCoverageSettings';
import { DAY_LABEL, unitDisplayName } from '@presentation/schedule/scheduleLabels';
import { useUnitCatalog } from '@presentation/units/useUnitCatalog';
import { LocalBalanceGateway } from './LocalBalanceGateway';
import { BalanceViewModel } from './BalanceViewModel';

const WEEK_OPTIONS = [4, 12, 24] as const;
const HEAT_DAYS = WEEK_DAYS.filter((day) => day !== WeekDay.Sunday);

function peakOf(rows: readonly { readonly counts: Readonly<Record<WeekDay, number>> }[]): number {
  let peak = 0;
  for (const row of rows) {
    for (const day of HEAT_DAYS) {
      peak = Math.max(peak, row.counts[day]);
    }
  }
  return peak;
}

export function BalancePage(): JSX.Element {
  const viewModel = useMemo(
    () =>
      new BalanceViewModel(
        new LocalBalanceGateway(
          new LocalStorageEmployeeDirectory(window.localStorage),
          new LocalStorageCoverageSettings(window.localStorage),
        ),
      ),
    [],
  );
  const [weeks, setWeeks] = useState<number>(12);

  useEffect(() => {
    void viewModel.load(weeks);
  }, [viewModel, weeks]);

  const rows = useStore(viewModel.store, (state) => state.rows);
  const maxSpread = useStore(viewModel.store, (state) => state.maxSpread);
  const loading = useStore(viewModel.store, (state) => state.loading);
  const error = useStore(viewModel.store, (state) => state.error);
  const catalog = useUnitCatalog();
  const peak = peakOf(rows);

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h2" component="h2">
          Equilíbrio
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Folgas rotativas acumuladas em várias semanas, com o cadastro e o piso salvos neste
          computador. Domingo é folga fixa e não entra na conta.
        </Typography>
      </Box>

      <SurfaceCard>
        <SectionHeader
          title={loading ? 'Calculando…' : `Diferença máxima: ${maxSpread}`}
          action={
            <TextField
              select
              label="Semanas"
              size="small"
              value={weeks}
              onChange={(event) => setWeeks(Number(event.target.value))}
              sx={{ width: 120 }}
            >
              {WEEK_OPTIONS.map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </TextField>
          }
        />

        {error !== null && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {rows.length === 0 && !loading ? (
          <Typography variant="body2" color="text.secondary">
            Nenhum colaborador cadastrado. Inclua a equipe em Colaboradores para ver o equilíbrio.
          </Typography>
        ) : (
          <HeatmapEquilibrio
            columns={HEAT_DAYS.map((day) => DAY_LABEL[day])}
            rows={rows.map((row) => ({
              id: row.registration,
              label: row.name,
              detail: unitDisplayName(row.unit, catalog),
              cells: HEAT_DAYS.map((day) => {
                const count = row.counts[day] ?? 0;
                return {
                  key: day,
                  value: count,
                  level: heatLevel(count, peak),
                  ariaLabel: `${row.name}, ${DAY_LABEL[day]}: ${count} folgas rotativas`,
                };
              }),
            }))}
          />
        )}
      </SurfaceCard>
    </Stack>
  );
}
