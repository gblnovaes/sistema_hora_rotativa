import { Box, Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { DayAssignment } from '@domain/scheduling/DayAssignment';
import type { WeekDay } from '@domain/scheduling/WeekDay';
import { departmentOf } from '@presentation/employees/employeeDirectory';
import { useUnitCatalog } from '@presentation/units/useUnitCatalog';
import { SchedulePagination } from './SchedulePagination';
import type { ScheduleCell, ScheduleRow } from './scheduleGateway';
import { assignmentKind, assignmentMeta, DAY_LABEL, unitDisplayName } from './scheduleLabels';
import { useSchedulePage } from './useSchedulePage';

interface WeekGridProps {
  readonly rows: readonly ScheduleRow[];
  /** Clique num dia de trabalho de quem tem folga rotativa move essa folga para o dia. */
  readonly onMoveRest?: (registration: string, day: WeekDay) => void;
}

/** Grade colaboradores × dias. A cor acompanha um texto, nunca é o único sinal. */
export function WeekGrid({ rows, onMoveRest }: WeekGridProps): JSX.Element {
  const catalog = useUnitCatalog();
  const { page, pageSize, pageRows, setPage, setPageSize } = useSchedulePage(rows);

  return (
    <Box>
      <Box sx={{ overflowX: 'auto' }}>
        <Table size="small" aria-label="Escala semanal por colaborador e dia">
          <TableHead>
            <TableRow>
              <TableCell>Matrícula</TableCell>
              <TableCell>Nome</TableCell>
              <TableCell>Unidade</TableCell>
              <TableCell>Departamento</TableCell>
              {rows[0]?.days.map((cell) => (
                <TableCell key={cell.day} align="center">
                  {DAY_LABEL[cell.day]}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {pageRows.map((row) => (
              <TableRow key={row.registration} hover>
                <TableCell>{row.registration}</TableCell>
                <TableCell>{row.name}</TableCell>
                <TableCell>{unitDisplayName(row.unit, catalog)}</TableCell>
                <TableCell>{departmentOf(row)}</TableCell>
                {row.days.map((cell) => (
                  <AssignmentCell
                    key={cell.day}
                    registration={row.registration}
                    name={row.name}
                    cell={cell}
                    movable={row.days.some((day) => day.assignment === DayAssignment.RotatingRest)}
                    onMoveRest={onMoveRest}
                  />
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>
      <SchedulePagination
        count={rows.length}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
      />
    </Box>
  );
}

function AssignmentCell({
  registration,
  name,
  cell,
  movable,
  onMoveRest,
}: {
  readonly registration: string;
  readonly name: string;
  readonly cell: ScheduleCell;
  readonly movable: boolean;
  readonly onMoveRest: ((registration: string, day: WeekDay) => void) | undefined;
}): JSX.Element {
  const theme = useTheme();
  const meta = assignmentMeta(cell.assignment);
  const swatch = theme.palette.domain[assignmentKind(cell.assignment)];
  const canMove = movable && cell.assignment === DayAssignment.Work && onMoveRest !== undefined;
  const label = `${name}, ${DAY_LABEL[cell.day]}: ${meta.label}`;
  const sx = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 72,
    px: 1,
    py: 0.5,
    borderRadius: `${theme.nexora.radius.xs}px`,
    fontSize: theme.typography.fontSize,
    fontWeight: 600,
    lineHeight: 1.4,
    bgcolor: swatch.bg,
    color: swatch.fg,
  } as const;

  return (
    <TableCell align="center" sx={{ px: 0.5 }}>
      {canMove ? (
        <Box
          component="button"
          type="button"
          aria-label={`Mover a folga rotativa de ${name} para ${DAY_LABEL[cell.day]}`}
          onClick={() => onMoveRest(registration, cell.day)}
          sx={{
            ...sx,
            border: 0,
            font: 'inherit',
            cursor: 'pointer',
            '&:focus-visible': {
              outline: '2px solid',
              outlineColor: 'primary.dark',
              outlineOffset: 2,
            },
          }}
        >
          {meta.label}
        </Box>
      ) : (
        <Box component="span" aria-label={label} sx={sx}>
          {meta.label}
        </Box>
      )}
    </TableCell>
  );
}
