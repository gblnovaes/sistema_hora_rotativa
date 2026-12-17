import type { ReactNode } from 'react';
import { Paper } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import type { SystemStyleObject } from '@mui/system';

interface SurfaceCardProps {
  readonly children: ReactNode;
  readonly sx?: SystemStyleObject<Theme>;
}

/**
 * Card branco arredondado, base visual de todo o dashboard.
 * Sombra suave, sem borda dura, no espírito do modelo de referência.
 */
export function SurfaceCard({ children, sx }: SurfaceCardProps): JSX.Element {
  return (
    <Paper
      elevation={0}
      sx={(theme) => ({
        p: 2.5,
        bgcolor: 'background.paper',
        boxShadow: theme.nexora.shadow.card,
        ...sx,
      })}
    >
      {children}
    </Paper>
  );
}
