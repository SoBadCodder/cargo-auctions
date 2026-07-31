import { Close } from '@mui/icons-material';
import { IconButton, InputAdornment } from '@mui/material';

interface ClearAdornmentProps {
  visible: boolean;
  onClear: () => void;
  offsetForSelect?: boolean;
}

const ClearAdornment = ({ visible, onClear, offsetForSelect = false }: ClearAdornmentProps) => {
  if (!visible) return null;

  return (
    <InputAdornment
      position="end"
      sx={offsetForSelect ? { position: 'absolute', right: 32 } : undefined}
    >
      <IconButton
        size="small"
        aria-label="Очистить"
        edge="end"
        onMouseDown={(event) => event.stopPropagation()}
        onClick={(event) => {
          event.stopPropagation();
          onClear();
        }}
      >
        <Close fontSize="small" />
      </IconButton>
    </InputAdornment>
  );
};

export default ClearAdornment;
