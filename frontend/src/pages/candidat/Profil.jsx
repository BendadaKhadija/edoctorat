import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

export default function Profil() {
  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        Mon profil
      </Typography>
      <Typography color="text.secondary">
        Le recapitulatif imprimable de ta candidature viendra ici.
      </Typography>
    </Paper>
  );
}