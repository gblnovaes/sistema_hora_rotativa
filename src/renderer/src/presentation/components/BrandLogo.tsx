import { Box } from '@mui/material';
import logo from '../../assets/brand/nexora-logo.svg';
import logoReverse from '../../assets/brand/nexora-logo-reverse.svg';
import mark from '../../assets/brand/nexora-mark.svg';
import markReverse from '../../assets/brand/nexora-mark-reverse.svg';

const SOURCES = {
  horizontal: { light: logo, reverse: logoReverse },
  mark: { light: mark, reverse: markReverse },
} as const;

interface BrandLogoProps {
  readonly variant: 'horizontal' | 'mark';
  readonly tone: 'light' | 'reverse';
  readonly height: number;
}

/** Logotipo do Nexora. As cores vêm do SVG; o componente não as repinta. */
export function BrandLogo({ variant, tone, height }: BrandLogoProps): JSX.Element {
  return (
    <Box
      component="img"
      src={SOURCES[variant][tone]}
      alt="Nexora"
      aria-label="Nexora"
      sx={{ height, width: 'auto', display: 'block' }}
    />
  );
}
