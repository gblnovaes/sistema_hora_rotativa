import { Box, Typography } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { typography } from '@presentation/theme/tokens';
import type { HeatLevel } from './heatLevel';

export interface HeatmapCell {
  readonly key: string;
  readonly value: number;
  readonly level: HeatLevel | null;
  readonly ariaLabel: string;
}

export interface HeatmapRow {
  readonly id: string;
  readonly label: string;
  readonly detail?: string;
  readonly cells: readonly HeatmapCell[];
}

interface HeatmapEquilibrioProps {
  readonly columns: readonly string[];
  readonly rows: readonly HeatmapRow[];
}

function heatTracks(theme: Theme, columns: number): string {
  return `minmax(${theme.spacing(20)}, 1.4fr) repeat(${columns}, minmax(${theme.spacing(5.5)}, 1fr))`;
}

/** Heatmap de 1 a 4. O número fica dentro da célula; o nível 4 usa o texto sobre a cor primária. */
export function HeatmapEquilibrio({ columns, rows }: HeatmapEquilibrioProps): JSX.Element {
  return (
    <Box role="grid" aria-label="Equilíbrio de folgas" sx={{ overflowX: 'auto' }}>
      <Box
        role="row"
        sx={(theme) => ({
          display: 'grid',
          gridTemplateColumns: heatTracks(theme, columns.length),
          gap: 1,
          mb: 1,
        })}
      >
        <Box role="columnheader" />
        {columns.map((column) => (
          <Typography
            key={column}
            role="columnheader"
            component="span"
            sx={{
              textAlign: 'center',
              fontWeight: typography.scale.bodyStrong.fontWeight,
              color: 'text.secondary',
            }}
          >
            {column}
          </Typography>
        ))}
      </Box>
      {rows.map((row) => (
        <Box
          key={row.id}
          role="row"
          sx={(theme) => ({
            display: 'grid',
            gridTemplateColumns: heatTracks(theme, columns.length),
            gap: 1,
            alignItems: 'center',
            mb: 1,
          })}
        >
          <Box role="rowheader">
            <Typography sx={{ fontWeight: typography.scale.bodyStrong.fontWeight }}>
              {row.label}
            </Typography>
            {row.detail !== undefined && (
              <Typography variant="body2" color="text.secondary">
                {row.detail}
              </Typography>
            )}
          </Box>
          {row.cells.map((cell) => (
            <Box
              key={cell.key}
              role="gridcell"
              aria-label={cell.ariaLabel}
              data-level={cell.level ?? 0}
              sx={(theme) => ({
                py: 1,
                textAlign: 'center',
                fontWeight: typography.weight.title,
                fontVariantNumeric: theme.nexora.numeric,
                borderRadius: `${theme.nexora.radius.xs}px`,
                bgcolor:
                  cell.level === null
                    ? theme.palette.surface.sunken
                    : theme.palette.heat[cell.level],
                color:
                  cell.level === 4
                    ? theme.palette.primary.contrastText
                    : theme.palette.text.primary,
              })}
            >
              {cell.value}
            </Box>
          ))}
        </Box>
      ))}
    </Box>
  );
}
