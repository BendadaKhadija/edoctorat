import Collapse from '@mui/material/Collapse';
import MuiAlert from '@mui/material/Alert';

/**
 * Bandeau de message.
 * type : 'success' | 'error' | 'warning' | 'info'
 */
export default function Alert({ type = 'info', message, onFermer }) {
  return (
    <Collapse in={Boolean(message)}>
      <MuiAlert severity={type} onClose={onFermer} sx={{ mb: 2 }}>
        {message}
      </MuiAlert>
    </Collapse>
  );
}