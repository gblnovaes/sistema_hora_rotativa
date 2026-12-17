import { Box, Typography } from '@mui/material';
import type { CoverageBar } from './dashboardViewData';

const CHART_HEIGHT = 128;

interface CoverageBarChartProps {
  readonly bars: readonly CoverageBar[];
}

/**
 * Barras de cobertura por dia (colaboradores trabalhando). Gradiente índigo
 * vertical, valor acima e dia abaixo, no estilo do modelo de referência.
 * A barra mais alta ocupa o gráfico inteiro, para a escala real não ser cortada.
 */
export function CoverageBarChart({ bars }: CoverageBarChartProps): JSX.Element {
  const scale = Math.max(1, ...bars.map((bar) => bar.working));
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 1.5, height: CHART_HEIGHT, mt: 1 }}>
      {bars.map((bar) => {
        const height = Math.round((bar.working / scale) * CHART_HEIGHT);
        return (
          <Box
            key={bar.day}
            sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}
          >
            <Typography sx={{ fontSize: 13, fontWeight: 600, color: 'text.secondary' }}>
              {bar.working}
            </Typography>
            <Box
              sx={(theme) => ({
                width: '100%',
                maxWidth: 34,
                height,
                borderRadius: `${theme.nexora.radius.sm}px`,
                background: `linear-gradient(180deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                outline: bar.highlight ? `3px solid ${theme.palette.primary.light}` : 'none',
                outlineOffset: 2,
              })}
            />
            <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>{bar.day}</Typography>
          </Box>
        );
      })}
    </Box>
  );
}
