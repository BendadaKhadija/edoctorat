import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import Alert from '../../components/Alert';
import FileUpload from '../../components/FileUpload';

export default function Infos() {
  const [cv, setCv] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [message, setMessage] = useState('');

  function enregistrer() {
    // Plus tard : PUT /api/candidat-info/ en multipart
    setMessage('Informations enregistrees (simulation, le backend arrive).');
  }

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>Mes informations personnelles</Typography>

      <Alert type="success" message={message} onFermer={() => setMessage('')} />

      <Stack spacing={2} sx={{ maxWidth: 520, mb: 3 }}>
        <TextField label="Nom" size="small" defaultValue="Amrani" />
        <TextField label="Prenom" size="small" defaultValue="Salma" />
        <TextField label="CIN" size="small" defaultValue="CD100001" />
        <TextField label="CNE" size="small" defaultValue="R130000001" />
        <TextField label="Telephone" size="small" defaultValue="0611111111" />
        <TextField label="Adresse" size="small" multiline rows={2} defaultValue="12 rue Atlas, Fes" />
      </Stack>

      <Divider sx={{ my: 3 }} />

      <Typography variant="subtitle1" gutterBottom>Documents</Typography>

      <Box sx={{ mb: 3 }}>
        <FileUpload
          libelle="Televerser mon CV"
          accept=".pdf"
          fichier={cv}
          onChange={setCv}
        />
      </Box>

      <Box sx={{ mb: 3 }}>
        <FileUpload
          libelle="Televerser ma photo"
          accept=".jpg,.jpeg,.png"
          fichier={photo}
          tailleMaxMo={2}
          onChange={setPhoto}
        />
      </Box>

      <Button variant="contained" onClick={enregistrer}>Enregistrer</Button>
    </Paper>
  );
}