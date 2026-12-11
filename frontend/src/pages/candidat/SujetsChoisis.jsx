import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

export default function SujetsChoisis() {
  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        Mes sujets choisis
      </Typography>
      <Typography color="text.secondary">
        Les 3 sujets auxquels tu as postule viendront ici.
      </Typography>
    </Paper>
  );
}
