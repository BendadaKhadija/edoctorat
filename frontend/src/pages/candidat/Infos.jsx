import { useState } from 'react';
import { useTranslation } from 'react-i18next';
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
  const { t } = useTranslation();
  const [cv, setCv] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [message, setMessage] = useState('');

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        {t('candidat.informations_personnels', 'Mes informations personnelles')}
      </Typography>

      <Alert type="success" message={message} onFermer={() => setMessage('')} />

      <Stack spacing={2} sx={{ maxWidth: 520, mb: 3 }}>
        <TextField label={t('candidat.info_perso.Nom', 'Nom')} size="small" defaultValue="Amrani" />
        <TextField label={t('candidat.info_perso.Prenom', 'Prenom')} size="small" defaultValue="Salma" />
        <TextField label={t('candidat.info_perso.CIN', 'CIN')} size="small" defaultValue="CD100001" />
        <TextField label={t('candidat.info_perso.CNE', 'CNE')} size="small" defaultValue="R130000001" />
        <TextField label={t('candidat.info_perso.telephone', 'Telephone')} size="small" defaultValue="0611111111" />
        <TextField
          label={t('candidat.info_perso.adresse_residence', 'Adresse')}
          size="small" multiline rows={2} defaultValue="12 rue Atlas, Fes"
        />
      </Stack>

      <Divider sx={{ my: 3 }} />

      <Typography variant="subtitle1" gutterBottom>
        {t('commun.documents', 'Documents')}
      </Typography>

      <Box sx={{ mb: 3 }}>
        <FileUpload
          libelle={t('commun.televerser_cv', 'Televerser mon CV')}
          accept=".pdf" fichier={cv} onChange={setCv}
        />
      </Box>

      <Box sx={{ mb: 3 }}>
        <FileUpload
          libelle={t('candidat.info_perso.importer_photo_profil', 'Televerser ma photo')}
          accept=".jpg,.jpeg,.png" fichier={photo} tailleMaxMo={2} onChange={setPhoto}
        />
      </Box>

      <Button variant="contained" onClick={() => setMessage('OK')}>
        {t('candidat.info_perso.confirmer', 'Enregistrer')}
      </Button>
    </Paper>
  );
}