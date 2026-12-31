import { useState } from 'react';

import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';

import { messageErreur } from '../../api/axios';

const LANGUES = [
  { code: 'fr', libelle: 'PV français' },
  { code: 'ar', libelle: 'PV arabe' },
];

function enregistrer(blob, nomFichier) {
  const url = URL.createObjectURL(blob);
  const lien = document.createElement('a');
  lien.href = url;
  lien.download = nomFichier;
  lien.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Télécharge un procès-verbal en français ou en arabe.
 * charger(langue) renvoie le PDF (Blob) ; nomFichier sans extension ; precision complète le nom accessible.
 */
export default function BoutonsPv({ charger, nomFichier, precision = '', onErreur }) {
  const [enCours, setEnCours] = useState('');

  async function telecharger(code) {
    setEnCours(code);
    onErreur?.('');
    try {
      enregistrer(await charger(code), `${nomFichier}${code === 'ar' ? '-ar' : ''}.pdf`);
    } catch (cause) {
      onErreur?.(messageErreur(cause, 'Impossible de générer le procès-verbal.'));
    } finally {
      setEnCours('');
    }
  }

  return (
    <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
      {LANGUES.map(({ code, libelle }) => (
        <Button
          key={code}
          size="small"
          variant="outlined"
          startIcon={<PictureAsPdfOutlinedIcon />}
          disabled={Boolean(enCours)}
          aria-label={[libelle, precision].filter(Boolean).join(' : ')}
          onClick={() => telecharger(code)}
          sx={{ whiteSpace: 'nowrap' }}
        >
          {enCours === code ? 'Génération…' : libelle}
        </Button>
      ))}
    </Stack>
  );
}
