import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from 'zustand';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  IconButton,
  ListItemText,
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
import EditIcon from '@mui/icons-material/Edit';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { hasSchedulePolicy, isKnownUnit, policyOf, Unit } from '@domain/scheduling/Unit';
import { StatusBadge } from '@presentation/components/StatusBadge';
import { SurfaceCard } from '@presentation/components/SurfaceCard';
import { SectionHeader } from '@presentation/components/SectionHeader';
import { unitName } from '@presentation/schedule/scheduleLabels';
import { SchedulePagination } from '@presentation/schedule/SchedulePagination';
import { useSchedulePage } from '@presentation/schedule/useSchedulePage';
import { sessionDiagnostics } from '@presentation/diagnostics/SessionDiagnostics';
import { employeeSelection } from '@presentation/layout/employeeSelection';
import { LocalStorageUnitCatalog } from '@presentation/units/LocalStorageUnitCatalog';
import { BUILTIN_UNITS, type UnitRecord } from '@presentation/units/unitCatalog';
import { EmployeesViewModel } from './EmployeesViewModel';
import { LocalStorageEmployeeDirectory } from './LocalStorageEmployeeDirectory';
import { departmentOf, EMPTY_DEPARTMENT, unitsOf, type EmployeeRecord } from './employeeDirectory';

function restSummary(unit: string): string {
  if (!isKnownUnit(unit) || !hasSchedulePolicy(unit)) {
    return 'Regra ainda não definida';
  }
  const policy = policyOf(unit);
  const fixed = policy.fixedRestDays.length === 2 ? 'Sáb + Dom' : 'Dom';
  return policy.rotatingRestCount > 0 ? `${fixed} + 1 rotativa` : `${fixed} fixas`;
}

function labelOf(id: string, catalog: readonly UnitRecord[]): string {
  return catalog.find((unit) => unit.id === id)?.name ?? unitName(id);
}

const EMPTY: EmployeeRecord = {
  registration: '',
  name: '',
  unit: Unit.Mooca,
  units: [Unit.Mooca],
  department: EMPTY_DEPARTMENT,
};

function unitLabels(record: EmployeeRecord, catalog: readonly UnitRecord[]): string {
  return unitsOf(record)
    .map((unit) => labelOf(unit, catalog))
    .join(', ');
}

export function EmployeesPage(): JSX.Element {
  const viewModel = useMemo(
    () =>
      new EmployeesViewModel(
        new LocalStorageEmployeeDirectory(window.localStorage),
        sessionDiagnostics,
      ),
    [],
  );
  useEffect(() => {
    void viewModel.load();
  }, [viewModel]);

  const employees = useStore(viewModel.store, (state) => state.employees);
  const error = useStore(viewModel.store, (state) => state.error);
  const pickedRegistration = useStore(
    employeeSelection,
    (state) => state.employee?.registration ?? null,
  );
  const { page, pageSize, pageRows, setPage, setPageSize } = useSchedulePage(employees);
  const selectedRowRef = useRef<HTMLTableRowElement>(null);

  const [catalog, setCatalog] = useState<readonly UnitRecord[]>(BUILTIN_UNITS);
  const [form, setForm] = useState<EmployeeRecord>(EMPTY);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    void new LocalStorageUnitCatalog(window.localStorage).list().then(setCatalog);
  }, []);

  useEffect(() => {
    if (pickedRegistration === null) {
      return;
    }
    const index = employees.findIndex((employee) => employee.registration === pickedRegistration);
    if (index >= 0) {
      setPage(Math.floor(index / pageSize));
    }
  }, [pickedRegistration, employees, pageSize, setPage]);

  useEffect(() => {
    selectedRowRef.current?.scrollIntoView({ block: 'nearest' });
  }, [pickedRegistration, employees, page]);

  const submit = async (): Promise<void> => {
    const savedRegistration = form.registration.trim();
    await viewModel.save(form);
    if (viewModel.store.getState().error === null) {
      setForm(EMPTY);
      setEditing(false);
      if (pickedRegistration === null) {
        const index = viewModel.store
          .getState()
          .employees.findIndex((employee) => employee.registration === savedRegistration);
        if (index >= 0) {
          setPage(Math.floor(index / pageSize));
        }
      }
    }
  };

  const edit = (record: EmployeeRecord): void => {
    setForm({ ...record, units: unitsOf(record), department: departmentOf(record) });
    setEditing(true);
  };

  const selectedUnits = unitsOf(form);
  const options = [...catalog];
  for (const id of selectedUnits) {
    if (!options.some((unit) => unit.id === id)) {
      options.push({ id, name: unitName(id), locked: false });
    }
  }

  const changeUnits = (value: unknown): void => {
    const next = typeof value === 'string' ? value.split(',') : (value as string[]);
    const fallback = next[0];
    if (fallback === undefined) {
      return;
    }
    const primary = next.includes(form.unit) ? form.unit : fallback;
    setForm({
      ...form,
      unit: primary,
      units: [primary, ...next.filter((unit) => unit !== primary)],
    });
  };

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h1" component="h1">
          Colaboradores
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Cadastro local. Os dados ficam salvos neste computador.
        </Typography>
      </Box>

      <SurfaceCard>
        <SectionHeader title={editing ? 'Editar colaborador' : 'Novo colaborador'} />
        {error !== null && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <TextField
            label="Matrícula"
            value={form.registration}
            disabled={editing}
            onChange={(event) => setForm({ ...form, registration: event.target.value })}
            sx={{ width: 140 }}
          />
          <TextField
            label="Nome"
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            sx={{ flex: 1, minWidth: 220 }}
          />
          <TextField
            select
            label="Unidade"
            value={selectedUnits}
            onChange={(event) => changeUnits(event.target.value)}
            SelectProps={{
              multiple: true,
              renderValue: (selected) =>
                (selected as string[]).map((unit) => labelOf(unit, options)).join(', '),
            }}
            sx={{ width: 280 }}
          >
            {options.map((unit) => (
              <MenuItem key={unit.id} value={unit.id}>
                <Checkbox
                  checked={selectedUnits.includes(unit.id)}
                  size="small"
                  tabIndex={-1}
                  disableRipple
                  sx={{ p: 0.5, mr: 1, pointerEvents: 'none' }}
                />
                <ListItemText
                  primary={
                    unit.id === form.unit && selectedUnits.length > 1
                      ? `${unit.name} · define as folgas`
                      : unit.name
                  }
                />
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="Departamento"
            value={form.department ?? EMPTY_DEPARTMENT}
            onChange={(event) => setForm({ ...form, department: event.target.value })}
            sx={{ width: 180 }}
          />
          <Button variant="contained" onClick={() => void submit()}>
            {editing ? 'Salvar' : 'Adicionar'}
          </Button>
          {editing && (
            <Button
              onClick={() => {
                setForm(EMPTY);
                setEditing(false);
              }}
            >
              Cancelar
            </Button>
          )}
          <Typography variant="caption" color="text.secondary" sx={{ flexBasis: '100%' }}>
            {selectedUnits.length > 1
              ? `Pode marcar mais de uma. As folgas seguem ${labelOf(form.unit, options)}.`
              : 'Pode marcar mais de uma.'}
          </Typography>
        </Box>
      </SurfaceCard>

      <SurfaceCard>
        <SectionHeader title={`Cadastrados (${employees.length})`} />
        {employees.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            Nenhum colaborador cadastrado ainda.
          </Typography>
        ) : (
          <>
            <Table size="small" aria-label="Colaboradores cadastrados">
              <TableHead>
                <TableRow>
                  <TableCell>Matrícula</TableCell>
                  <TableCell>Nome</TableCell>
                  <TableCell>Unidade</TableCell>
                  <TableCell>Departamento</TableCell>
                  <TableCell>Folgas</TableCell>
                  <TableCell align="right">Ações</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {pageRows.map((employee) => (
                  <TableRow
                    key={employee.registration}
                    hover
                    selected={employee.registration === pickedRegistration}
                    ref={employee.registration === pickedRegistration ? selectedRowRef : null}
                  >
                    <TableCell>{employee.registration}</TableCell>
                    <TableCell>{employee.name}</TableCell>
                    <TableCell>{unitLabels(employee, catalog)}</TableCell>
                    <TableCell>{departmentOf(employee)}</TableCell>
                    <TableCell>
                      <StatusBadge
                        tone={
                          restSummary(employee.unit) === 'Regra ainda não definida'
                            ? 'warning'
                            : 'info'
                        }
                        label={
                          unitsOf(employee).length > 1
                            ? `${labelOf(employee.unit, catalog)} · ${restSummary(employee.unit)}`
                            : restSummary(employee.unit)
                        }
                      />
                    </TableCell>
                    <TableCell align="right">
                      <IconButton size="small" aria-label="Editar" onClick={() => edit(employee)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        aria-label="Remover"
                        onClick={() => void viewModel.remove(employee.registration)}
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <SchedulePagination
              count={employees.length}
              page={page}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
            />
          </>
        )}
      </SurfaceCard>
    </Stack>
  );
}
