import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

export default function Postuler() {
  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        Postuler a un sujet
      </Typography>
      <Typography color="text.secondary">
        La liste des sujets publies viendra ici.
      </Typography>
    </Paper>
  );
}