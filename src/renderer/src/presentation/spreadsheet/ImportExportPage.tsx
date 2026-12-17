import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { useStore } from 'zustand';
import {
  Alert,
  Box,
  Button,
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
import UploadFileIcon from '@mui/icons-material/UploadFile';
import DownloadIcon from '@mui/icons-material/Download';
import { Unit } from '@domain/scheduling/Unit';
import { SectionHeader } from '@presentation/components/SectionHeader';
import { SurfaceCard } from '@presentation/components/SurfaceCard';
import { sessionDiagnostics } from '@presentation/diagnostics/SessionDiagnostics';
import { LocalStorageEmployeeDirectory } from '@presentation/employees/LocalStorageEmployeeDirectory';
import { LocalScheduleGateway } from '@presentation/schedule/LocalScheduleGateway';
import { LocalStorageScheduleStore } from '@presentation/schedule/LocalStorageScheduleStore';
import { unitDisplayName } from '@presentation/schedule/scheduleLabels';
import { useUnitCatalog } from '@presentation/units/useUnitCatalog';
import { weekRangeLabel, weekTabLabel } from '@presentation/schedule/weekLabels';
import { LocalStorageCoverageSettings } from '@presentation/rules/LocalStorageCoverageSettings';
import { BrowserFileSaver } from './fileSaver';
import type { ExportScope } from './exportScope';
import { ImportExportViewModel, type ExportSelection } from './ImportExportViewModel';

const AUTO = 'auto';
const ALL = 'all';
const EVERY = '__all__';

export function ImportExportPage(): JSX.Element {
  const viewModel = useMemo(() => {
    const directory = new LocalStorageEmployeeDirectory(window.localStorage);
    return new ImportExportViewModel(
      directory,
      new LocalScheduleGateway(
        directory,
        new LocalStorageCoverageSettings(window.localStorage),
        new LocalStorageScheduleStore(window.localStorage),
      ),
      new BrowserFileSaver(),
      sessionDiagnostics,
    );
  }, []);
  useEffect(() => {
    void viewModel.loadWeeks();
  }, [viewModel]);

  const fileInput = useRef<HTMLInputElement>(null);
  const [selection, setSelection] = useState<string>('0');
  const [unitFilter, setUnitFilter] = useState(EVERY);
  const [departmentFilter, setDepartmentFilter] = useState(EVERY);

  const catalog = useUnitCatalog();
  const fileName = useStore(viewModel.store, (state) => state.fileName);
  const preview = useStore(viewModel.store, (state) => state.preview);
  const unit = useStore(viewModel.store, (state) => state.unit);
  const unitLocked = useStore(viewModel.store, (state) => state.unitLocked);
  const weeks = useStore(viewModel.store, (state) => state.weeks);
  const exportUnits = useStore(viewModel.store, (state) => state.exportUnits);
  const exportDepartments = useStore(viewModel.store, (state) => state.exportDepartments);
  const outdated = useStore(viewModel.store, (state) => state.outdated);
  const message = useStore(viewModel.store, (state) => state.message);
  const error = useStore(viewModel.store, (state) => state.error);

  const chooseFile = async (event: ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = event.target.files?.[0];
    if (file === undefined) {
      return;
    }
    const excel = file.name.toLowerCase().endsWith('.xlsx');
    viewModel.previewImport(file.name, excel ? await file.arrayBuffer() : await file.text());
    event.target.value = '';
  };

  const exportSelection = (): ExportSelection => (selection === ALL ? 'all' : Number(selection));
  const exportScope = (): ExportScope => ({
    unit: unitFilter === EVERY ? null : unitFilter,
    department: departmentFilter === EVERY ? null : departmentFilter,
  });

  useEffect(() => {
    if (unitFilter !== EVERY && !exportUnits.includes(unitFilter)) {
      setUnitFilter(EVERY);
    }
  }, [exportUnits, unitFilter]);

  useEffect(() => {
    if (departmentFilter !== EVERY && !exportDepartments.includes(departmentFilter)) {
      setDepartmentFilter(EVERY);
    }
  }, [exportDepartments, departmentFilter]);

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h1" component="h1">
          Importar e exportar planilha
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Aceita a planilha de escala em CSV ou Excel (.xlsx), com as abas Administrativo, Mooca,
          Loja 485 e Loja 680. A confirmação grava o cadastro e a semana do arquivo.
        </Typography>
      </Box>

      {message !== null && <Alert severity="success">{message}</Alert>}
      {error !== null && <Alert severity="error">{error}</Alert>}

      <SurfaceCard>
        <SectionHeader
          title="Importar colaboradores"
          action={
            <Button
              variant="contained"
              startIcon={<UploadFileIcon />}
              onClick={() => fileInput.current?.click()}
            >
              Escolher planilha
            </Button>
          }
        />
        <input
          ref={fileInput}
          type="file"
          accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          hidden
          aria-label="Arquivo da planilha"
          onChange={(event) => void chooseFile(event)}
        />

        {preview === null ? (
          <Typography variant="body2" color="text.secondary">
            Escolha um CSV ou Excel. Antes de gravar, você confere a lista aqui. Quem já tem o mesmo
            número é atualizado, sem duplicar. Uma matrícula repetida com outro nome fica de fora.
          </Typography>
        ) : (
          <Stack spacing={2}>
            {preview.periodStart !== null && (
              <Typography variant="body2">
                {`A semana de ${weekRangeLabel(preview.periodStart)} será gravada com Trabalho, Folga, Férias e INSS como estão no arquivo.`}
              </Typography>
            )}
            <Stack direction="row" spacing={2} alignItems="center">
              <Typography variant="body2" sx={{ flex: 1 }}>
                <strong>{fileName}</strong>: {preview.employees.length} colaborador(es)
                encontrado(s)
                {preview.issues.length > 0 && `, ${preview.issues.length} linha(s) com problema`}.
              </Typography>
              {unitLocked ? (
                <Typography variant="body2" color="text.secondary">
                  A unidade vem do nome da aba.
                </Typography>
              ) : (
                <TextField
                  select
                  size="small"
                  label="Unidade"
                  value={unit ?? AUTO}
                  onChange={(event) =>
                    viewModel.setUnit(
                      event.target.value === AUTO ? null : (event.target.value as Unit),
                    )
                  }
                  sx={{ minWidth: 220 }}
                >
                  <MenuItem value={AUTO}>Deduzir pelas folgas</MenuItem>
                  {Object.values(Unit).map((item) => (
                    <MenuItem key={item} value={item}>
                      {unitDisplayName(item, catalog)}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            </Stack>

            {preview.issues.length > 0 && (
              <Alert severity="warning">
                {preview.issues.map((issue) => `Linha ${issue.line}: ${issue.message}`).join(' ')}
              </Alert>
            )}

            {preview.employees.length > 0 && (
              <Box sx={{ overflowX: 'auto' }}>
                <Table size="small" aria-label="Colaboradores a importar">
                  <TableHead>
                    <TableRow>
                      <TableCell>Nº</TableCell>
                      <TableCell>Colaborador</TableCell>
                      <TableCell>Horário / Turno</TableCell>
                      <TableCell>Unidade</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {preview.employees.map((employee) => (
                      <TableRow key={employee.registration} hover>
                        <TableCell>{employee.registration}</TableCell>
                        <TableCell>{employee.name}</TableCell>
                        <TableCell>{employee.shift ?? '—'}</TableCell>
                        <TableCell>{unitDisplayName(employee.unit, catalog)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            )}

            <Box>
              <Button
                variant="contained"
                disabled={preview.employees.length === 0}
                onClick={() => void viewModel.confirmImport()}
              >
                {`Importar ${preview.employees.length} colaborador(es)`}
              </Button>
            </Box>
          </Stack>
        )}
      </SurfaceCard>

      <SurfaceCard>
        <SectionHeader title="Exportar escala" />
        {weeks.length === 0 && (
          <Alert severity="info" sx={{ mb: 2 }}>
            Ainda não há escala salva. Abra a Escala semanal para gerar a primeira e depois exporte
            aqui.
          </Alert>
        )}
        {outdated && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            O cadastro mudou depois que a escala foi salva, então a planilha não inclui as mudanças.
            Gere a escala de novo na Escala semanal antes de exportar.
          </Alert>
        )}
        <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap" useFlexGap>
          <TextField
            select
            size="small"
            label="Período"
            value={selection}
            onChange={(event) => setSelection(event.target.value)}
            sx={{ minWidth: 280 }}
            disabled={weeks.length === 0}
          >
            {weeks.map((week) => (
              <MenuItem key={week.index} value={String(week.index)}>
                {weekTabLabel(week.index, week.startDate)}
              </MenuItem>
            ))}
            {weeks.length > 1 && (
              <MenuItem value={ALL}>{`Todas as ${weeks.length} semanas`}</MenuItem>
            )}
          </TextField>
          <TextField
            select
            size="small"
            label="Unidade"
            value={exportUnits.includes(unitFilter) ? unitFilter : EVERY}
            onChange={(event) => setUnitFilter(event.target.value)}
            sx={{ minWidth: 200 }}
            disabled={weeks.length === 0}
          >
            <MenuItem value={EVERY}>Todas</MenuItem>
            {exportUnits.map((item) => (
              <MenuItem key={item} value={item}>
                {unitDisplayName(item, catalog)}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            label="Departamento"
            value={exportDepartments.includes(departmentFilter) ? departmentFilter : EVERY}
            onChange={(event) => setDepartmentFilter(event.target.value)}
            sx={{ minWidth: 200 }}
            disabled={weeks.length === 0}
          >
            <MenuItem value={EVERY}>Todos</MenuItem>
            {exportDepartments.map((item) => (
              <MenuItem key={item} value={item}>
                {item}
              </MenuItem>
            ))}
          </TextField>
          <Button
            variant="contained"
            startIcon={<DownloadIcon />}
            disabled={weeks.length === 0}
            onClick={() => void viewModel.exportXlsx(exportSelection(), exportScope())}
          >
            Exportar Excel
          </Button>
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            disabled={weeks.length === 0}
            onClick={() => void viewModel.exportCsv(exportSelection(), exportScope())}
          >
            Exportar CSV
          </Button>
        </Stack>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          Dá para exportar todo mundo ou só uma unidade e um departamento. O Excel sai no mesmo
          padrão da importação, com o período, o horário e Trabalho, Folga, Férias ou INSS. O
          arquivo traz a escala salva, inclusive as trocas manuais da Escala semanal.
        </Typography>
      </SurfaceCard>
    </Stack>
  );
}
