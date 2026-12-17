import { Box } from '@mui/material';

/**
 * Faixa invisível no lugar da barra nativa, para a janela continuar arrastável.
 * A altura vem do overlay (`titlebar-area-*`); fora do Electron ela colapsa.
 */
export function WindowDragRegion(): JSX.Element {
  return (
    <Box
      aria-hidden
      sx={(theme) => ({
        position: 'fixed',
        zIndex: theme.zIndex.appBar,
        top: 'env(titlebar-area-y, 0px)',
        left: 'env(titlebar-area-x, 0px)',
        width: 'env(titlebar-area-width, 100%)',
        height: 'env(titlebar-area-height, 0px)',
        WebkitAppRegion: 'drag',
      })}
    />
  );
}
