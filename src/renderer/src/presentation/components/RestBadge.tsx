import { Box } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import type { SystemStyleObject } from '@mui/system';
import { typography } from '@presentation/theme/tokens';

export type RestKind = 'work' | 'restFixed' | 'restRotating' | 'vacation' | 'inss';

const LABEL: Record<RestKind, string> = {
  work: 'Trabalho',
  restFixed: 'Folga fixa',
  restRotating: 'Folga rotativa',
  vacation: 'Férias',
  inss: 'INSS',
};

const SHAPE: Record<RestKind, 'square' | 'circle' | 'diamond' | 'triangle'> = {
  work: 'square',
  restFixed: 'square',
  restRotating: 'circle',
  vacation: 'diamond',
  inss: 'triangle',
};

interface RestBadgeProps {
  readonly kind: RestKind;
  /** Substitui o rótulo longo quando a célula precisa de um texto curto. */
  readonly label?: string;
}

function markerSx(
  theme: Theme,
  shape: (typeof SHAPE)[RestKind],
  mark: string,
): SystemStyleObject<Theme> {
  const size = theme.spacing(1);
  const base: SystemStyleObject<Theme> = {
    width: size,
    height: size,
    flexShrink: 0,
    bgcolor: mark,
  };
  if (shape === 'circle') {
    return { ...base, borderRadius: `${theme.nexora.radius.pill}px` };
  }
  if (shape === 'diamond') {
    return { ...base, transform: 'rotate(45deg)' };
  }
  if (shape === 'triangle') {
    return {
      width: 0,
      height: 0,
      flexShrink: 0,
      borderLeft: `${theme.spacing(0.5)} solid transparent`,
      borderRight: `${theme.spacing(0.5)} solid transparent`,
      borderBottom: `${theme.spacing(1)} solid ${mark}`,
    };
  }
  return base;
}

/** Cor, marcador de forma e rótulo de um tipo de dia. */
export function RestBadge({ kind, label }: RestBadgeProps): JSX.Element {
  const shape = SHAPE[kind];
  return (
    <Box
      component="span"
      sx={(theme) => {
        const swatch = theme.palette.domain[kind];
        return {
          display: 'inline-flex',
          alignItems: 'center',
          gap: 0.5,
          px: 1,
          py: 0.5,
          borderRadius: `${theme.nexora.radius.sm}px`,
          bgcolor: swatch.bg,
          color: swatch.fg,
          fontWeight: typography.scale.bodyStrong.fontWeight,
          fontSize: typography.scale.caption.fontSize,
          lineHeight: `${typography.scale.caption.lineHeight}px`,
        };
      }}
    >
      <Box
        component="span"
        data-shape={shape}
        aria-hidden
        sx={(theme) => markerSx(theme, shape, theme.palette.domain[kind].mark)}
      />
      {label ?? LABEL[kind]}
    </Box>
  );
}
