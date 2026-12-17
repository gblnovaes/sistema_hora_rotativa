import { Box, Stack, Typography } from '@mui/material';
import { StatusBadge } from '@presentation/components/StatusBadge';
import type { PendingItem } from './dashboardViewData';

interface PendingPanelProps {
  readonly items: readonly PendingItem[];
}

/** Pendências e alertas da escala, no estilo "Upcoming events" do modelo. */
export function PendingPanel({ items }: PendingPanelProps): JSX.Element {
  return (
    <Stack spacing={1.5}>
      {items.map((item) => (
        <Box
          key={item.title}
          sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 0.5 }}
        >
          <StatusBadge tone="warning" label={item.title} />
          <Typography variant="body2" color="text.secondary">
            {item.when}
          </Typography>
        </Box>
      ))}
    </Stack>
  );
}
