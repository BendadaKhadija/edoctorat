import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

export default function Notifications() {
  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        Mes notifications
      </Typography>
      <Typography color="text.secondary">
        Les convocations aux entretiens et les resultats viendront ici.
      </Typography>
    </Paper>
  );
}