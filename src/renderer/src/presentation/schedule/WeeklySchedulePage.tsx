import { useEffect, useMemo } from 'react';
import { useStore } from 'zustand';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
  Tab,
  Tabs,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import type { WeekDay } from '@domain/scheduling/WeekDay';
import { SectionHeader } from '@presentation/components/SectionHeader';
import { SurfaceCard } from '@presentation/components/SurfaceCard';
import { LocalStorageEmployeeDirectory } from '@presentation/employees/LocalStorageEmployeeDirectory';
import { LocalStorageCoverageSettings } from '@presentation/rules/LocalStorageCoverageSettings';
import { sessionDiagnostics } from '@presentation/diagnostics/SessionDiagnostics';
import {
  employeeSelection,
  selectEmployee,
  selectUnit,
} from '@presentation/layout/employeeSelection';
import { LocalScheduleGateway } from './LocalScheduleGateway';
import { LocalStorageScheduleStore } from './LocalStorageScheduleStore';
import { confirmationCopy } from './confirmationCopy';
import {
  HORIZON_OPTIONS,
  WeeklyScheduleViewModel,
  type PendingChange,
} from './WeeklyScheduleViewModel';
import type { ScheduleWeekView } from './scheduleGateway';
import { PeriodOverview } from './PeriodOverview';
import { savedAtLabel, weekRangeLabel, weekTabLabel } from './weekLabels';
import { assignmentKind, assignmentLegend, assignmentMeta } from './scheduleLabels';
import { visibleScheduleRows } from './visibleSchedule';
import { WeekGrid } from './WeekGrid';

const LEGEND = assignmentLegend();

export function WeeklySchedulePage(): JSX.Element {
  const viewModel = useMemo(
    () =>
      new WeeklyScheduleViewModel(
        new LocalScheduleGateway(
          new LocalStorageEmployeeDirectory(window.localStorage),
          new LocalStorageCoverageSettings(window.localStorage),
          new LocalStorageScheduleStore(window.localStorage),
        ),
        sessionDiagnostics,
      ),
    [],
  );
  useEffect(() => {
    void viewModel.load();
  }, [viewModel]);

  const weeks = useStore(viewModel.store, (state) => state.weeks);
  const selectedIndex = useStore(viewModel.store, (state) => state.selectedIndex);
  const horizonWeeks = useStore(viewModel.store, (state) => state.horizonWeeks);
  const savedAt = useStore(viewModel.store, (state) => state.savedAt);
  const outdated = useStore(viewModel.store, (state) => state.outdated);
  const imported = useStore(viewModel.store, (state) => state.imported);
  const notice = useStore(viewModel.store, (state) => state.notice);
  const pending = useStore(viewModel.store, (state) => state.pending);
  const selected = weeks[selectedIndex];
  const rows = selected?.rows ?? [];
  const picked = useStore(employeeSelection, (state) => state.employee);
  const unitId = useStore(employeeSelection, (state) => state.unitId);
  const unitLabel = useStore(employeeSelection, (state) => state.unitName);
  const scope = {
    unitId,
    registration: picked?.registration ?? null,
  };
  const visibleRows = visibleScheduleRows(rows, scope);
  const overviewWeeks = weeks.map((week) => ({
    ...week,
    rows: visibleScheduleRows(week.rows, scope),
  }));
  const overviewHasRows = overviewWeeks.some((week) => week.rows.length > 0);
  const pickedInPeriod =
    picked !== null &&
    weeks.some((week) => week.rows.some((row) => row.registration === picked.registration));
  const pickedInUnit =
    picked !== null &&
    (unitId === null ||
      weeks.some((week) =>
        week.rows.some((row) => row.registration === picked.registration && row.unit === unitId),
      ));
  const violations = selected?.violations ?? [];
  const loading = useStore(viewModel.store, (state) => state.loading);
  const error = useStore(viewModel.store, (state) => state.error);

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h2" component="h2">
          Escala semanal
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Semana atual e semanas futuras, geradas a partir do cadastro deste computador. Nas
          unidades com folga rotativa, clique num dia de trabalho para levar a folga para lá. A
          escala fica salva neste computador e toda alteração pede a sua confirmação.
        </Typography>
      </Box>

      <SurfaceCard>
        <SectionHeader
          title={
            loading
              ? 'Gerando escala…'
              : selected === undefined
                ? 'Semana'
                : `Semana ${weekRangeLabel(selected.startDate)} (${visibleRows.length})`
          }
          action={
            <Stack direction="row" spacing={2} alignItems="center">
              <ToggleButtonGroup
                size="small"
                exclusive
                value={horizonWeeks}
                disabled={loading || imported}
                aria-label="Período planejado"
                onChange={(_, weeks: number | null) => {
                  if (weeks !== null) {
                    void viewModel.setHorizon(weeks);
                  }
                }}
              >
                {HORIZON_OPTIONS.map((option) => (
                  <ToggleButton key={option.weeks} value={option.weeks}>
                    {option.label}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
              <Button
                variant="contained"
                disabled={loading}
                onClick={() => void viewModel.requestRegenerate()}
              >
                Gerar novamente
              </Button>
            </Stack>
          }
        />

        {weeks.length > 0 && (
          <Tabs
            value={selectedIndex}
            onChange={(_, index: number) => viewModel.selectWeek(index)}
            variant="scrollable"
            scrollButtons="auto"
            aria-label="Semanas do período"
            sx={{ mb: 2 }}
          >
            {weeks.map((week) => (
              <Tab
                key={week.index}
                value={week.index}
                label={weekTabLabel(week.index, week.startDate, week.imported === true)}
              />
            ))}
          </Tabs>
        )}

        <Stack direction="row" spacing={1} sx={{ mb: 2 }} aria-label="Legenda da escala">
          {LEGEND.map((item) => {
            const kind = assignmentKind(item.assignment);
            return (
              <Box
                key={item.assignment}
                sx={(theme) => ({
                  px: 1.25,
                  py: 0.5,
                  borderRadius: `${theme.nexora.radius.xs}px`,
                  fontSize: theme.typography.pxToRem(12),
                  fontWeight: 600,
                  bgcolor: theme.palette.domain[kind].bg,
                  color: theme.palette.domain[kind].fg,
                })}
              >
                {assignmentMeta(item.assignment).label}
              </Box>
            );
          })}
        </Stack>

        {notice !== null && (
          <Alert severity="info" sx={{ mb: 2 }}>
            {notice}
          </Alert>
        )}
        {savedAt !== null && (
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
            {`Escala salva em ${savedAtLabel(savedAt)}.`}
          </Typography>
        )}
        {outdated && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            O cadastro de colaboradores mudou depois que esta escala foi salva. Use &ldquo;Gerar
            novamente&rdquo; para incluir as mudanças.
          </Alert>
        )}
        {error !== null && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        {violations.length > 0 && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            {violations.join(' ')}
          </Alert>
        )}
        {unitId !== null && picked === null && (
          <Alert
            severity="info"
            sx={{ mb: 2 }}
            action={
              <Button color="inherit" size="small" onClick={() => selectUnit(null, null)}>
                Ver todas
              </Button>
            }
          >
            {`Escala de ${unitLabel ?? 'unidade selecionada'}.`}
          </Alert>
        )}
        {picked !== null && (
          <Alert
            severity="info"
            sx={{ mb: 2 }}
            action={
              <Button color="inherit" size="small" onClick={() => selectEmployee(null)}>
                Ver todos
              </Button>
            }
          >
            {`Escala de ${picked.name} · ${picked.unitName}.`}
          </Alert>
        )}

        {rows.length === 0 && !loading && error === null ? (
          <Typography variant="body2" color="text.secondary">
            Nenhum colaborador cadastrado. Inclua a equipe em Colaboradores para gerar a escala.
          </Typography>
        ) : visibleRows.length === 0 && picked !== null ? (
          <Typography variant="body2" color="text.secondary">
            {!pickedInPeriod
              ? `${picked.name} não está na escala salva. Gere novamente para incluir o cadastro atual.`
              : unitId !== null && !pickedInUnit
                ? `${picked.name} não está na escala de ${unitLabel ?? 'esta unidade'}.`
                : `${picked.name} não aparece nesta semana.`}
          </Typography>
        ) : visibleRows.length === 0 && unitId !== null ? (
          <Typography variant="body2" color="text.secondary">
            {`Nenhum colaborador de ${unitLabel ?? 'esta unidade'} nesta semana.`}
          </Typography>
        ) : visibleRows.length === 0 ? null : (
          <WeekGrid
            rows={visibleRows}
            {...(imported
              ? {}
              : {
                  onMoveRest: (registration: string, day: WeekDay) =>
                    viewModel.requestMove(registration, day),
                })}
          />
        )}
      </SurfaceCard>

      <ConfirmChange
        change={pending}
        weeks={weeks}
        onConfirm={() => void viewModel.confirm()}
        onCancel={() => viewModel.cancel()}
      />

      {overviewHasRows && (
        <SurfaceCard>
          <SectionHeader title="Visão do período" />
          <PeriodOverview
            weeks={overviewWeeks}
            selectedIndex={selectedIndex}
            onSelectWeek={(index) => viewModel.selectWeek(index)}
          />
        </SurfaceCard>
      )}
    </Stack>
  );
}

interface ConfirmChangeProps {
  readonly change: PendingChange | null;
  readonly weeks: readonly ScheduleWeekView[];
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
}

/** Aviso antes de alterar a escala. O foco inicial fica em "Cancelar", a opção segura. */
function ConfirmChange({ change, weeks, onConfirm, onCancel }: ConfirmChangeProps): JSX.Element {
  const copy = change === null ? null : confirmationCopy(change, weeks);
  return (
    <Dialog
      open={copy !== null}
      onClose={onCancel}
      aria-labelledby="confirm-change-title"
      aria-describedby="confirm-change-body"
    >
      <DialogTitle id="confirm-change-title">{copy?.title}</DialogTitle>
      <DialogContent>
        <DialogContentText id="confirm-change-body">{copy?.body}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button autoFocus onClick={onCancel}>
          Cancelar
        </Button>
        <Button variant="contained" onClick={onConfirm}>
          {copy?.confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
