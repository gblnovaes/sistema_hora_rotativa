import { Box } from '@mui/material';
import { DayAssignment } from '@domain/scheduling/DayAssignment';
import type { WeekDay } from '@domain/scheduling/WeekDay';
import { WeekGrid as DayGrid, type WeekGridRow } from '@presentation/components/WeekGrid';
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

function cellText(cell: ScheduleCell): string {
  const kind = assignmentKind(cell.assignment);
  if (kind === 'work') {
    return '8h24';
  }
  if (kind === 'restFixed') {
    return 'Folga';
  }
  if (kind === 'restRotating') {
    return 'Rotativa';
  }
  return assignmentMeta(cell.assignment).label;
}

function toGridRows(
  rows: readonly ScheduleRow[],
  catalog: readonly { readonly id: string; readonly name: string }[],
  onMoveRest: WeekGridProps['onMoveRest'],
): WeekGridRow[] {
  return rows.map((row) => {
    const movable = row.days.some((day) => day.assignment === DayAssignment.RotatingRest);
    return {
      id: row.registration,
      name: row.name,
      detail: `${unitDisplayName(row.unit, catalog)} · ${departmentOf(row)}`,
      cells: row.days.map((cell) => ({
        key: cell.day,
        text: cellText(cell),
        kind: assignmentKind(cell.assignment),
        ariaLabel: `${row.name}, matrícula ${row.registration}, ${DAY_LABEL[cell.day]}: ${assignmentMeta(cell.assignment).label}`,
        activatable: movable && cell.assignment === DayAssignment.Work && onMoveRest !== undefined,
      })),
    };
  });
}

/** Grade da escala salva: paginação e troca de folga em volta da grade visual. */
export function WeekGrid({ rows, onMoveRest }: WeekGridProps): JSX.Element {
  const catalog = useUnitCatalog();
  const { page, pageSize, pageRows, setPage, setPageSize } = useSchedulePage(rows);
  const gridRows = toGridRows(pageRows, catalog, onMoveRest);
  const dayLabels = pageRows[0]?.days.map((cell) => DAY_LABEL[cell.day]) ?? [];

  return (
    <Box>
      <DayGrid
        rows={gridRows}
        dayLabels={dayLabels}
        onActivate={(registration, day) => onMoveRest?.(registration, day as WeekDay)}
      />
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
