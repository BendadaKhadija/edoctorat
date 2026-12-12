import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

export default function Parcours() {
  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        Mon parcours
      </Typography>
      <Typography color="text.secondary">
        Les diplomes (bac, licence, master...) viendront ici.
      </Typography>
    </Paper>
  );
}