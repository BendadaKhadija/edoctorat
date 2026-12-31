import { useState } from 'react';

import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';
import Alert from '@mui/material/Alert';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

import { getPvGlobalLabo } from '../../api/laboApi';
import BoutonsPv from '../personnel/BoutonsPv';
import PageLabo from './PageLabo';

export default function PvGlobal() {
  const [erreur, setErreur] = useState('');

  return (
    <PageLabo
      icone={<PictureAsPdfOutlinedIcon />}
      titre="PV global"
      description="Tous les sujets, candidats et résultats du laboratoire, avec les signatures des commissions et du directeur."
    >
      {erreur && <Alert severity="error">{erreur}</Alert>}
      <Paper variant="outlined" sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Télécharger le procès-verbal</Typography>
        <BoutonsPv charger={getPvGlobalLabo} nomFichier="pv-global-labo" onErreur={setErreur} />
      </Paper>
    </PageLabo>
  );
}
