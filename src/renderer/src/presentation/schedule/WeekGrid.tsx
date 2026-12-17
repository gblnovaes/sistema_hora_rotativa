import { Box } from '@mui/material';
import { DayAssignment } from '@domain/scheduling/DayAssignment';
import type { WeekDay } from '@domain/scheduling/WeekDay';
import { WeekGrid as DayGrid, type WeekGridRow } from '@presentation/components/WeekGrid';
import { departmentOf } from '@presentation/employees/employeeDirectory';
import { useUnitCatalog } from '@presentation/units/useUnitCatalog';
import { SchedulePagination } from './SchedulePagination';
import type { ScheduleRow } from './scheduleGateway';
import {
  assignmentKind,
  assignmentMeta,
  DAY_LABEL,
  scheduleCellLabel,
  unitDisplayName,
} from './scheduleLabels';
import { useSchedulePage } from './useSchedulePage';
import { scheduleDayHeaderLabel } from './weekLabels';

interface WeekGridProps {
  readonly rows: readonly ScheduleRow[];
  /** Segunda-feira da semana (`AAAA-MM-DD`). */
  readonly startDate: string;
  /** Clique num dia de trabalho de quem tem folga rotativa move essa folga para o dia. */
  readonly onMoveRest?: (registration: string, day: WeekDay) => void;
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
        text: scheduleCellLabel(cell.assignment),
        kind: assignmentKind(cell.assignment),
        ariaLabel: `${row.name}, matrícula ${row.registration}, ${DAY_LABEL[cell.day]}: ${assignmentMeta(cell.assignment).label}`,
        activatable: movable && cell.assignment === DayAssignment.Work && onMoveRest !== undefined,
      })),
    };
  });
}

/** Grade da escala salva: paginação e troca de folga em volta da grade visual. */
export function WeekGrid({ rows, startDate, onMoveRest }: WeekGridProps): JSX.Element {
  const catalog = useUnitCatalog();
  const { page, pageSize, pageRows, setPage, setPageSize } = useSchedulePage(rows);
  const gridRows = toGridRows(pageRows, catalog, onMoveRest);
  const dayLabels =
    pageRows[0]?.days.map((cell) => scheduleDayHeaderLabel(cell.day, startDate)) ?? [];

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
