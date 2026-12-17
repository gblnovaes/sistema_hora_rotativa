import { Box } from '@mui/material';
import { KpiCard } from '@presentation/components/KpiCard';
import type { KpiTile } from './dashboardViewData';

interface KpiTilesProps {
  readonly tiles: readonly KpiTile[];
}

/** Faixa de indicadores-chave. */
export function KpiTiles({ tiles }: KpiTilesProps): JSX.Element {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 2 }}>
      {tiles.map((tile) => (
        <KpiCard key={tile.label} label={tile.label} value={tile.value} footer={tile.hint} />
      ))}
    </Box>
  );
}
