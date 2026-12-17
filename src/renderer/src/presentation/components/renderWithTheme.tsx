import { ThemeProvider } from '@mui/material';
import { render, type RenderResult } from '@testing-library/react';
import type { ReactElement } from 'react';
import { buildTheme } from '@presentation/theme/theme';

export function renderWithTheme(ui: ReactElement): RenderResult {
  return render(<ThemeProvider theme={buildTheme('light')}>{ui}</ThemeProvider>);
}
