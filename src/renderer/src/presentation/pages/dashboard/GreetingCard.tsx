import { Box, Button, Typography } from '@mui/material';

interface GreetingCardProps {
  readonly name: string;
  readonly summary: string;
  readonly actionLabel: string;
  readonly onOpenSchedule: () => void;
}

/** Cabeçalho de boas-vindas, no lugar do "Hello Grace!" do modelo. */
export function GreetingCard({
  name,
  summary,
  actionLabel,
  onOpenSchedule,
}: GreetingCardProps): JSX.Element {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        borderRadius: (theme) => `${theme.nexora.radius.lg}px`,
        p: 3,
        color: (theme) => theme.palette.primary.contrastText,
        background: (theme) =>
          `linear-gradient(120deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
        boxShadow: (theme) => theme.nexora.shadow.greeting,
      }}
    >
      <Box sx={{ flex: 1 }}>
        <Typography variant="h2" sx={{ color: 'inherit', fontSize: 24, fontWeight: 700 }}>
          Olá, {name}!
        </Typography>
        <Typography sx={{ color: 'inherit', mt: 1, maxWidth: 420, fontSize: 14 }}>
          {summary}
        </Typography>
        <Button
          variant="contained"
          onClick={onOpenSchedule}
          sx={{
            mt: 2.5,
            bgcolor: (theme) => theme.palette.background.paper,
            color: (theme) => theme.palette.primary.main,
            fontWeight: 600,
            '&:hover': { bgcolor: (theme) => theme.palette.background.paper },
          }}
        >
          {actionLabel}
        </Button>
      </Box>
      <WeekMotif />
    </Box>
  );
}

/** Motivo decorativo: uma semana 5x2 estilizada (5 dias cheios, 2 vazados). */
function WeekMotif(): JSX.Element {
  const days = [1, 1, 1, 1, 1, 0, 0];
  return (
    <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 1, pr: 1 }} aria-hidden>
      {days.map((filled, index) => (
        <Box
          key={index}
          sx={{
            width: 18,
            height: 56 + (index % 3) * 12,
            borderRadius: (theme) => `${theme.nexora.radius.xs}px`,
            bgcolor: filled ? 'primary.contrastText' : 'transparent',
            border: 2,
            borderColor: 'primary.contrastText',
            alignSelf: 'flex-end',
          }}
        />
      ))}
    </Box>
  );
}
