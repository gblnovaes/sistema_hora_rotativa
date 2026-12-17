import { useEffect, useMemo } from 'react';
import { useStore } from 'zustand';
import {
  Alert,
  Box,
  Button,
  Chip,
  MenuItem,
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
import { Unit } from '@domain/scheduling/Unit';
import { WEEK_DAYS, type WeekDay } from '@domain/scheduling/WeekDay';
import { LocalStorageEmployeeDirectory } from '@presentation/employees/LocalStorageEmployeeDirectory';
import { employeeSelection } from '@presentation/layout/employeeSelection';
import { DAY_LABEL } from '@presentation/schedule/scheduleLabels';
import { BrowserFileSaver } from '@presentation/spreadsheet/fileSaver';
import { SurfaceCard } from '@presentation/components/SurfaceCard';
import { typography } from '@presentation/theme/tokens';
import { LocalStorageUnitCatalog } from '@presentation/units/LocalStorageUnitCatalog';
import type { FeaturedEmployeeRow } from './featuredEmployees';
import { FeaturedEmployeesViewModel } from './FeaturedEmployeesViewModel';

interface FeaturedEmployeesPageProps {
  readonly onBack: () => void;
  readonly onOpenEmployee: (row: FeaturedEmployeeRow) => void;
  readonly viewModel?: FeaturedEmployeesViewModel;
}

export function FeaturedEmployeesPage({
  onBack,
  onOpenEmployee,
  viewModel,
}: FeaturedEmployeesPageProps): JSX.Element {
  const model = useMemo(() => {
    if (viewModel !== undefined) {
      return viewModel;
    }
    const storage = window.localStorage;
    return new FeaturedEmployeesViewModel(
      new LocalStorageEmployeeDirectory(storage),
      new LocalStorageUnitCatalog(storage),
      new BrowserFileSaver(),
    );
  }, [viewModel]);

  const menuUnitId = useStore(employeeSelection, (state) => state.unitId);
  const loading = useStore(model.store, (state) => state.loading);
  const error = useStore(model.store, (state) => state.error);
  const text = useStore(model.store, (state) => state.text);
  const unitId = useStore(model.store, (state) => state.unitId);
  const restDay = useStore(model.store, (state) => state.restDay);
  const sort = useStore(model.store, (state) => state.sort);
  const page = useStore(model.store, (state) => state.page);
  const pageRows = useStore(model.store, (state) => state.pageRows);
  const total = useStore(model.store, (state) => state.total);
  const pageCount = useStore(model.store, (state) => state.pageCount);
  const from = useStore(model.store, (state) => state.from);
  const to = useStore(model.store, (state) => state.to);
  const unitOptions = useStore(model.store, (state) => state.unitOptions);
  const allCount = useStore(model.store, (state) => state.allCount);
  const matchingUnits = useStore(model.store, (state) => state.matchingUnits);

  useEffect(() => {
    void model.load();
  }, [model]);

  useEffect(() => {
    model.setUnit(menuUnitId);
  }, [model, menuUnitId]);

  return (
    <Stack spacing={3}>
      <Stack
        direction="row"
        spacing={2}
        sx={{ alignItems: 'flex-start', justifyContent: 'space-between' }}
      >
        <Box>
          <Button onClick={onBack} aria-label="Voltar ao Dashboard">
            ← Dashboard
          </Button>
          <Typography variant="h1">Colaboradores em destaque</Typography>
          <Typography
            sx={{
              color: 'text.secondary',
              fontSize: typography.scale.body.fontSize,
              lineHeight: `${typography.scale.body.lineHeight}px`,
            }}
          >
            {summary(total, matchingUnits)}
          </Typography>
        </Box>
        <Button variant="contained" onClick={() => model.exportCsv()}>
          Exportar lista
        </Button>
      </Stack>

      <SurfaceCard>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mb: 2 }}>
          <TextField
            label="Buscar por nome ou matrícula"
            size="small"
            fullWidth
            value={text}
            onChange={(event) => model.setText(event.target.value)}
          />
          <TextField
            select
            label="Unidade"
            size="small"
            fullWidth
            value={unitId ?? ''}
            onChange={(event) =>
              model.setUnit(event.target.value === '' ? null : event.target.value)
            }
          >
            <MenuItem value="">{`Todas (${allCount})`}</MenuItem>
            {unitOptions.map((option) => (
              <MenuItem key={option.id} value={option.id}>
                {`${option.label} (${option.count})`}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Dia de folga"
            size="small"
            fullWidth
            value={restDay ?? ''}
            onChange={(event) =>
              model.setRestDay(event.target.value === '' ? null : (event.target.value as WeekDay))
            }
          >
            <MenuItem value="">Qualquer dia</MenuItem>
            {WEEK_DAYS.map((day) => (
              <MenuItem key={day} value={day}>
                {DAY_LABEL[day]}
              </MenuItem>
            ))}
          </TextField>
        </Stack>

        {loading ? <Typography>Carregando…</Typography> : null}
        {loading ? null : error !== null ? (
          <Alert severity="error">{error}</Alert>
        ) : total === 0 ? (
          <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
            <Typography>Nenhum colaborador encontrado</Typography>
            <Button variant="outlined" onClick={() => model.clearFilters()}>
              Limpar filtros
            </Button>
          </Stack>
        ) : (
          <>
            <Table size="small" aria-label="Colaboradores em destaque">
              <TableHead>
                <TableRow>
                  <TableCell aria-sort={sort === 'asc' ? 'ascending' : 'descending'}>
                    <Button
                      aria-label="Ordenar por nome"
                      onClick={() => model.setSort(sort === 'asc' ? 'desc' : 'asc')}
                    >
                      Nome
                    </Button>
                  </TableCell>
                  <TableCell aria-sort="none">Matrícula</TableCell>
                  <TableCell aria-sort="none">Unidade</TableCell>
                  <TableCell aria-sort="none">Departamento</TableCell>
                  <TableCell aria-sort="none">Horário</TableCell>
                  <TableCell aria-sort="none">Folgas</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {pageRows.map((row) => (
                  <TableRow
                    key={row.registration}
                    hover
                    tabIndex={0}
                    aria-label={`${row.name}, matrícula ${row.registration}`}
                    onClick={() => onOpenEmployee(row)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault();
                        onOpenEmployee(row);
                      }
                    }}
                    sx={{ cursor: 'pointer' }}
                  >
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.name}</TableCell>
                    <TableCell>{row.registration}</TableCell>
                    <TableCell>
                      <UnitBadge unitId={row.unitId} label={row.unitLabel} />
                    </TableCell>
                    <TableCell>
                      <Box
                        component="span"
                        sx={
                          row.departmentEmpty
                            ? { color: 'text.secondary', fontStyle: 'italic' }
                            : { fontStyle: 'normal' }
                        }
                      >
                        {row.department}
                      </Box>
                    </TableCell>
                    <TableCell>{row.shift}</TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={0.5} useFlexGap sx={{ flexWrap: 'wrap' }}>
                        {row.restChips.map((chip) => (
                          <Chip key={chip} label={chip} size="small" />
                        ))}
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <Stack
              component="nav"
              aria-label="Paginação"
              direction="row"
              spacing={1}
              sx={{ alignItems: 'center', flexWrap: 'wrap', mt: 2 }}
            >
              <Typography sx={{ fontSize: typography.scale.body.fontSize }}>
                {`Mostrando ${from}–${to} de ${total}`}
              </Typography>
              <Button
                aria-label="Página anterior"
                disabled={page === 0}
                onClick={() => model.setPage(page - 1)}
              >
                Anterior
              </Button>
              {Array.from({ length: pageCount }, (_, index) => {
                const current = index === page;
                return (
                  <Button
                    key={index}
                    size="small"
                    variant={current ? 'contained' : 'text'}
                    aria-label={`Página ${index + 1}`}
                    onClick={() => model.setPage(index)}
                    {...(current ? { 'aria-current': 'page' as const } : {})}
                  >
                    {index + 1}
                  </Button>
                );
              })}
              <Button
                aria-label="Próxima página"
                disabled={page >= pageCount - 1}
                onClick={() => model.setPage(page + 1)}
              >
                Próxima
              </Button>
            </Stack>
          </>
        )}
      </SurfaceCard>
    </Stack>
  );
}

function summary(total: number, units: number): string {
  const people = total === 1 ? '1 colaborador' : `${total} colaboradores`;
  const places = units === 1 ? '1 unidade' : `${units} unidades`;
  return `${people} em ${places} · ordenados por nome`;
}

function unitColors(
  theme: Theme,
  unitId: string,
): { readonly bgcolor: string; readonly color: string } {
  if (unitId === Unit.Mooca) {
    return { bgcolor: theme.palette.primary.light, color: theme.palette.primary.dark };
  }
  if (unitId === Unit.Loja485) {
    return { bgcolor: theme.palette.success.light, color: theme.palette.success.main };
  }
  if (unitId === Unit.Loja680) {
    return { bgcolor: theme.palette.warning.light, color: theme.palette.warning.main };
  }
  return { bgcolor: theme.palette.info.light, color: theme.palette.info.main };
}

function UnitBadge({
  unitId,
  label,
}: {
  readonly unitId: string;
  readonly label: string;
}): JSX.Element {
  return (
    <Box
      component="span"
      sx={(theme) => {
        const colors = unitColors(theme, unitId);
        return {
          display: 'inline-flex',
          px: 1,
          py: 0.5,
          borderRadius: `${theme.nexora.radius.sm}px`,
          bgcolor: colors.bgcolor,
          color: colors.color,
          fontSize: typography.scale.caption.fontSize,
          fontWeight: typography.scale.bodyStrong.fontWeight,
          lineHeight: `${typography.scale.caption.lineHeight}px`,
        };
      }}
    >
      {label}
    </Box>
  );
}
