import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';

/** Le rond qui tourne pendant le chargement. */
export default function Loader({ taille = 40 }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
      <CircularProgress size={taille} />
    </Box>
  );
}