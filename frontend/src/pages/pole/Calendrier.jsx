import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import Alert from '../../components/Alert';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import { getCalendrier, messageErreur, updateCalendrier } from '../../api/poleApi';

export default function Calendrier() {
  const [periodes, setPeriodes] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [message, setMessage] = useState({ type: 'success', texte: '' });
  // La periode en cours de modification (null = fenetre fermee)
  const [edition, setEdition] = useState(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    getCalendrier()
      .then(setPeriodes)
      .catch(() => setMessage({ type: 'error', texte: 'Impossible de charger le calendrier.' }))
      .finally(() => setChargement(false));
  }, [version]);

  const enregistrer = () => {
    updateCalendrier(edition.id, edition.dateDebut, edition.dateFin)
      .then(() => {
        setMessage({ type: 'success', texte: `Periode « ${edition.action} » mise a jour.` });
        setEdition(null);
        setVersion((v) => v + 1);
      })
      .catch((e) => setMessage({ type: 'error', texte: messageErreur(e, 'La modification a echoue.') }));
  };

  const colonnes = [
    { cle: 'action', libelle: 'Etape' },
    { cle: 'pour', libelle: 'Concerne' },
    { cle: 'dateDebut', libelle: 'Debut' },
    { cle: 'dateFin', libelle: 'Fin' },
    {
      cle: 'actions',
      libelle: '',
      rendu: (p) => (
        <Button size="small" variant="outlined" onClick={() => setEdition({ ...p })}>
          Modifier
        </Button>
      ),
    },
  ];

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h5" sx={{ mb: 2 }}>Calendrier</Typography>

      <Alert type={message.type} message={message.texte} onFermer={() => setMessage({ ...message, texte: '' })} />

      <DataTable colonnes={colonnes} lignes={periodes} chargement={chargement} messageVide="Aucune periode." />

      <Modal
        ouvert={edition !== null}
        titre={edition ? `Modifier : ${edition.action}` : ''}
        onFermer={() => setEdition(null)}
        actions={
          <>
            <Button onClick={() => setEdition(null)}>Annuler</Button>
            <Button variant="contained" onClick={enregistrer}>Enregistrer</Button>
          </>
        }
      >
        {edition && (
          <Box sx={{ display: 'flex', gap: 2, pt: 1 }}>
            <TextField
              label="Date de debut"
              type="date"
              value={edition.dateDebut}
              onChange={(e) => setEdition({ ...edition, dateDebut: e.target.value })}
              slotProps={{ inputLabel: { shrink: true } }}
              fullWidth
            />
            <TextField
              label="Date de fin"
              type="date"
              value={edition.dateFin}
              onChange={(e) => setEdition({ ...edition, dateFin: e.target.value })}
              slotProps={{ inputLabel: { shrink: true } }}
              fullWidth
            />
          </Box>
        )}
      </Modal>
    </Paper>
  );
}
