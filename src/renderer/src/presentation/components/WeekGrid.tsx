import { useEffect, useRef, useState } from 'react';
import { Box, Typography } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { typography } from '@presentation/theme/tokens';
import { RestBadge, type RestKind } from './RestBadge';

export interface WeekGridCell {
  readonly key: string;
  readonly text: string;
  readonly kind: RestKind;
  readonly ariaLabel: string;
  /** Quando verdadeiro, clique e Enter disparam `onActivate`. */
  readonly activatable?: boolean;
}

export interface WeekGridRow {
  readonly id: string;
  readonly name: string;
  readonly detail?: string;
  readonly cells: readonly WeekGridCell[];
}

interface WeekGridProps {
  readonly rows: readonly WeekGridRow[];
  readonly dayLabels: readonly string[];
  readonly onActivate?: (rowId: string, cellKey: string) => void;
}

const DAY_FALLBACK = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'] as const;

function clamp(value: number, max: number): number {
  if (value < 0) {
    return 0;
  }
  if (value > max) {
    return max;
  }
  return value;
}

function weekTracks(theme: Theme, columns: number): string {
  return `minmax(${theme.spacing(22.5)}, 1.4fr) repeat(${columns}, minmax(${theme.spacing(11)}, 1fr))`;
}

/** Grade de colaboradores por dia, com navegação por setas. */
export function WeekGrid({ rows, dayLabels, onActivate }: WeekGridProps): JSX.Element {
  const columns = dayLabels.length > 0 ? dayLabels : DAY_FALLBACK;
  const [cursor, setCursor] = useState({ row: 0, col: 0 });
  const cells = useRef(new Map<string, HTMLElement>());
  const moved = useRef(false);

  useEffect(() => {
    if (!moved.current) {
      return;
    }
    cells.current.get(`${cursor.row}:${cursor.col}`)?.focus();
  }, [cursor]);

  const move = (rowDelta: number, colDelta: number): void => {
    const lastRow = Math.max(rows.length - 1, 0);
    const lastCol = Math.max((rows[0]?.cells.length ?? columns.length) - 1, 0);
    moved.current = true;
    setCursor((current) => ({
      row: clamp(current.row + rowDelta, lastRow),
      col: clamp(current.col + colDelta, lastCol),
    }));
  };

  return (
    <Box role="grid" aria-label="Escala semanal" sx={{ overflowX: 'auto' }}>
      <Box
        role="row"
        sx={(theme) => ({
          display: 'grid',
          gridTemplateColumns: weekTracks(theme, columns.length),
          gap: 1,
          mb: 1,
        })}
      >
        <Box role="columnheader" />
        {columns.map((label) => (
          <Typography
            key={label}
            role="columnheader"
            component="span"
            sx={{
              textAlign: 'center',
              fontWeight: typography.scale.bodyStrong.fontWeight,
              color: 'text.secondary',
            }}
          >
            {label}
          </Typography>
        ))}
      </Box>
      {rows.map((row, rowIndex) => (
        <Box
          key={row.id}
          role="row"
          sx={(theme) => ({
            display: 'grid',
            gridTemplateColumns: weekTracks(theme, columns.length),
            gap: 1,
            alignItems: 'center',
            mb: 1,
          })}
        >
          <Box role="rowheader">
            <Typography sx={{ fontWeight: typography.scale.bodyStrong.fontWeight }}>
              {row.name}
            </Typography>
            {row.detail !== undefined && (
              <Typography variant="body2" color="text.secondary">
                {row.detail}
              </Typography>
            )}
          </Box>
          {row.cells.map((cell, colIndex) => {
            const selected = cursor.row === rowIndex && cursor.col === colIndex;
            return (
              <Box
                key={cell.key}
                role="gridcell"
                aria-label={cell.ariaLabel}
                data-kind={cell.kind}
                tabIndex={selected ? 0 : -1}
                ref={(node: HTMLElement | null) => {
                  const id = `${rowIndex}:${colIndex}`;
                  if (node === null) {
                    cells.current.delete(id);
                    return;
                  }
                  cells.current.set(id, node);
                }}
                onClick={() => {
                  if (cell.activatable === true) {
                    onActivate?.(row.id, cell.key);
                  }
                }}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowRight') {
                    event.preventDefault();
                    move(0, 1);
                  } else if (event.key === 'ArrowLeft') {
                    event.preventDefault();
                    move(0, -1);
                  } else if (event.key === 'ArrowDown') {
                    event.preventDefault();
                    move(1, 0);
                  } else if (event.key === 'ArrowUp') {
                    event.preventDefault();
                    move(-1, 0);
                  } else if (
                    (event.key === 'Enter' || event.key === ' ') &&
                    cell.activatable === true
                  ) {
                    event.preventDefault();
                    onActivate?.(row.id, cell.key);
                  }
                }}
                sx={(theme) => ({
                  display: 'flex',
                  justifyContent: 'center',
                  p: 0.5,
                  borderRadius: `${theme.nexora.radius.xs}px`,
                  border:
                    cell.kind === 'restRotating'
                      ? `1px dashed ${theme.palette.amber.main}`
                      : `1px solid ${theme.palette.line.default}`,
                  cursor: cell.activatable === true ? 'pointer' : 'default',
                })}
              >
                <RestBadge kind={cell.kind} label={cell.text} />
              </Box>
            );
          })}
        </Box>
      ))}
    </Box>
  );
}
