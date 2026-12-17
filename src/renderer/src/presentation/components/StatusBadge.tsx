import { Box } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { typography } from '@presentation/theme/tokens';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import type { ReactNode } from 'react';

export type StatusTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

const ICON: Record<StatusTone, ReactNode> = {
  success: <CheckCircleOutlineIcon fontSize="small" />,
  warning: <WarningAmberIcon fontSize="small" />,
  danger: <ErrorOutlineIcon fontSize="small" />,
  info: <InfoOutlinedIcon fontSize="small" />,
  neutral: <RemoveCircleOutlineIcon fontSize="small" />,
};

interface StatusBadgeProps {
  readonly tone: StatusTone;
  readonly label: string;
  /** Substitui o ícone do tom quando a permissão pede um símbolo próprio. */
  readonly icon?: ReactNode;
}

function toneColors(
  theme: Theme,
  tone: StatusTone,
): { readonly bgcolor: string; readonly color: string } {
  if (tone === 'neutral') {
    return { bgcolor: theme.palette.surface.sunken, color: theme.palette.text.secondary };
  }
  if (tone === 'danger') {
    return { bgcolor: theme.palette.error.light, color: theme.palette.error.main };
  }
  const paletteTone = theme.palette[tone];
  return { bgcolor: paletteTone.light, color: paletteTone.main };
}

/** Estado sempre com ícone e palavra, nunca só com cor. */
export function StatusBadge({ tone, label, icon }: StatusBadgeProps): JSX.Element {
  return (
    <Box
      component="span"
      sx={(theme) => {
        const colors = toneColors(theme, tone);
        return {
          display: 'inline-flex',
          alignItems: 'center',
          gap: 0.5,
          px: 1,
          py: 0.5,
          borderRadius: `${theme.nexora.radius.sm}px`,
          bgcolor: colors.bgcolor,
          color: colors.color,
          fontWeight: typography.scale.bodyStrong.fontWeight,
          fontSize: typography.scale.caption.fontSize,
          lineHeight: `${typography.scale.caption.lineHeight}px`,
        };
      }}
    >
      {icon ?? ICON[tone]}
      {label}
    </Box>
  );
}
