import { Typography } from '@mui/material';
import { SurfaceCard } from './SurfaceCard';

interface KpiCardProps {
  readonly label: string;
  readonly value: string;
  readonly footer: string;
}

/** Indicador com rótulo, número em Manrope e uma linha de rodapé. */
export function KpiCard({ label, value, footer }: KpiCardProps): JSX.Element {
  return (
    <SurfaceCard sx={{ p: 2 }}>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="kpi" component="p">
        {value}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {footer}
      </Typography>
    </SurfaceCard>
  );
}
