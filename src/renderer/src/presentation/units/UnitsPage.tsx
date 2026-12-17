import { useEffect, useMemo, useState } from 'react';
import { useStore } from 'zustand';
import {
  Alert,
  Box,
  Button,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditIcon from '@mui/icons-material/Edit';
import { hasSchedulePolicy, isKnownUnit, policyOf } from '@domain/scheduling/Unit';
import { SectionHeader } from '@presentation/components/SectionHeader';
import { SurfaceCard } from '@presentation/components/SurfaceCard';
import { sessionDiagnostics } from '@presentation/diagnostics/SessionDiagnostics';
import { LocalStorageEmployeeDirectory } from '@presentation/employees/LocalStorageEmployeeDirectory';
import { LocalStorageUnitCatalog } from './LocalStorageUnitCatalog';
import { UnitsViewModel } from './UnitsViewModel';
import type { UnitRecord } from './unitCatalog';

function restSummary(unit: UnitRecord): string {
  if (!isKnownUnit(unit.id) || !hasSchedulePolicy(unit.id)) {
    return 'Regra ainda não definida';
  }
  const policy = policyOf(unit.id);
  const fixed = policy.fixedRestDays.length === 2 ? 'Sáb + Dom' : 'Dom';
  return policy.rotatingRestCount > 0 ? `${fixed} + 1 rotativa` : `${fixed} fixas`;
}

export function UnitsPage(): JSX.Element {
  const viewModel = useMemo(
    () =>
      new UnitsViewModel(
        new LocalStorageUnitCatalog(window.localStorage),
        new LocalStorageEmployeeDirectory(window.localStorage),
        sessionDiagnostics,
      ),
    [],
  );
  useEffect(() => {
    void viewModel.load();
  }, [viewModel]);

  const units = useStore(viewModel.store, (state) => state.units);
  const error = useStore(viewModel.store, (state) => state.error);
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const submit = async (): Promise<void> => {
    if (editingId === null) {
      await viewModel.add(name);
    } else {
      await viewModel.rename(editingId, name);
    }
    if (viewModel.store.getState().error === null) {
      setName('');
      setEditingId(null);
    }
  };

  const edit = (unit: UnitRecord): void => {
    setName(unit.name);
    setEditingId(unit.id);
  };

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h2" component="h2">
          Unidades
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Cadastre as unidades da operação. Elas aparecem no colaborador. O nome de qualquer unidade
          pode ser alterado, mesmo as que já vieram preenchidas. O Administrativo folga sábado e
          domingo. As demais unidades folgam domingo e mais um dia rotativo, como a Mooca.
        </Typography>
      </Box>

      <SurfaceCard>
        <SectionHeader title={editingId === null ? 'Nova unidade' : 'Editar unidade'} />
        {error !== null && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <TextField
            label="Nome"
            value={name}
            onChange={(event) => setName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                void submit();
              }
            }}
            sx={{ flex: 1, minWidth: 220 }}
          />
          <Button variant="contained" onClick={() => void submit()}>
            {editingId === null ? 'Adicionar' : 'Salvar'}
          </Button>
          {editingId !== null && (
            <Button
              onClick={() => {
                setName('');
                setEditingId(null);
              }}
            >
              Cancelar
            </Button>
          )}
        </Box>
      </SurfaceCard>

      <SurfaceCard>
        <SectionHeader title={`Cadastradas (${units.length})`} />
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Nome</TableCell>
              <TableCell>Folgas</TableCell>
              <TableCell align="right">Ações</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {units.map((unit) => (
              <TableRow key={unit.id} hover>
                <TableCell>{unit.name}</TableCell>
                <TableCell>{restSummary(unit)}</TableCell>
                <TableCell align="right">
                  <IconButton
                    size="small"
                    aria-label={`Editar ${unit.name}`}
                    onClick={() => edit(unit)}
                  >
                    <EditIcon fontSize="small" />
                  </IconButton>
                  <IconButton
                    size="small"
                    aria-label={`Remover ${unit.name}`}
                    onClick={() => void viewModel.remove(unit.id)}
                  >
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </SurfaceCard>
    </Stack>
  );
}
