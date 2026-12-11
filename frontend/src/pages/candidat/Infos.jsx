import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

export default function Infos() {
  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        Mes informations personnelles
      </Typography>
      <Typography color="text.secondary">
        Le formulaire (nom, CIN, CNE, adresse, CV, photo...) viendra ici.
      </Typography>
    </Paper>
  );
}