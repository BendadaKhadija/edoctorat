import { useState } from 'react';
import Alert from '@mui/material/Alert';

import { getPvSujet } from '../../api/professeurApi';
import BoutonsPv from '../personnel/BoutonsPv';

/** Les PV d'un sujet, toutes commissions confondues. */
export default function PvSujet({ sujetId }) {
  const [erreur, setErreur] = useState('');
  return (
    <>
      <BoutonsPv charger={(langue) => getPvSujet(sujetId, undefined, langue)} nomFichier={`pv-sujet-${sujetId}`} onErreur={setErreur} />
      {erreur && <Alert severity="error" sx={{ mt: 1 }}>{erreur}</Alert>}
    </>
  );
}
