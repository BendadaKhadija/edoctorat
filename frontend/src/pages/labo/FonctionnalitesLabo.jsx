import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import HourglassTopOutlinedIcon from '@mui/icons-material/HourglassTopOutlined';
import Button from '@mui/material/Button';
import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';
import { getPvGlobalLabo } from '../../api/laboApi';

function telecharger(blob, nom) {
  const url = URL.createObjectURL(blob);
  const lien = document.createElement('a');
  lien.href = url;
  lien.download = nom;
  lien.click();
  URL.revokeObjectURL(url);
}

export default function FonctionnalitesLabo({ titre, fonctionnalites }) {
  const [erreur, setErreur] = useState('');
  const [chargement, setChargement] = useState(false);

  async function telechargerPv() {
    setChargement(true);
    setErreur('');
    try {
      const blob = await getPvGlobalLabo();
      telecharger(blob, 'pv-global-labo.pdf');
    } catch (cause) {
      setErreur(cause?.response?.data?.message || 'Impossible de générer le PV global.');
    } finally {
      setChargement(false);
    }
  }

  return (
    <Stack spacing={3}>
      <Paper component="header" variant="outlined" sx={{ p: 3 }}>
        <Typography variant="h4" fontWeight={750}>{titre}</Typography>
      </Paper>
      <Alert severity="warning">
        {titre === 'PV global'
          ? 'Le PV global utilise les commissions et évaluations réelles du laboratoire.'
          : 'Cette fonctionnalité nécessite un contrat backend autorisé. Aucun endpoint n’a été inventé et aucun succès n’est simulé.'}
      </Alert>
      {erreur && <Alert severity="error">{erreur}</Alert>}
      <Paper variant="outlined" sx={{ p: 3 }}>
        <Stack spacing={2}>
          {fonctionnalites.map((item) => (
            <Stack key={item} direction="row" spacing={1} alignItems="center">
              <HourglassTopOutlinedIcon color="action" />
              <Typography>{item}</Typography>
            </Stack>
          ))}
          {titre === 'PV global' && (
            <Button
              variant="contained"
              startIcon={<PictureAsPdfOutlinedIcon />}
              disabled={chargement}
              onClick={telechargerPv}
            >
              {chargement ? 'Génération…' : 'Télécharger le PV global'}
            </Button>
          )}
        </Stack>
      </Paper>
    </Stack>
  );
}
