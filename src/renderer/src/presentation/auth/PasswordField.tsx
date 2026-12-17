import { IconButton, InputAdornment, TextField } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';

interface PasswordFieldProps {
  readonly label: string;
  readonly value: string;
  readonly autoComplete: string;
  readonly show: boolean;
  readonly onToggle: () => void;
  readonly onChange: (value: string) => void;
  readonly helperText?: string;
}

export function PasswordField({
  label,
  value,
  autoComplete,
  show,
  onToggle,
  onChange,
  helperText,
}: PasswordFieldProps): JSX.Element {
  return (
    <TextField
      label={label}
      type={show ? 'text' : 'password'}
      value={value}
      autoComplete={autoComplete}
      onChange={(event) => onChange(event.target.value)}
      helperText={helperText}
      fullWidth
      InputProps={{
        endAdornment: (
          <InputAdornment position="end">
            <IconButton
              aria-label={show ? 'Ocultar senha' : 'Mostrar senha'}
              onClick={onToggle}
              edge="end"
            >
              {show ? <VisibilityOffIcon /> : <VisibilityIcon />}
            </IconButton>
          </InputAdornment>
        ),
      }}
    />
  );
}
