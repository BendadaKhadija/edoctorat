import { useState } from 'react';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import Alert from '../../components/Alert';
import ConfirmDialog from '../../components/ConfirmDialog';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';

const CANDIDATURES_FICTIVES = [
  { id: 1, titre: 'Apprentissage profond pour l imagerie medicale', professeur: 'A. Bakouch', date: '2026-12-05',
    description: 'Detection de pathologies sur images IRM.' },
  { id: 3, titre: 'Securite des applications web', professeur: 'M. Ibriz', date: '2026-12-06',
    description: 'Detection d intrusions par apprentissage.' },
];

export default function SujetsChoisis() {
  const [candidatures, setCandidatures] = useState(CANDIDATURES_FICTIVES);
  const [detail, setDetail] = useState(null);     // sujet affiche dans la Modal
  const [aRetirer, setARetirer] = useState(null); // sujet en attente de confirmation
  const [message, setMessage] = useState('');

  function confirmerRetrait() {
    setCandidatures((liste) => liste.filter((c) => c.id !== aRetirer.id));
    setMessage(`Candidature retiree : ${aRetirer.titre}`);
    setARetirer(null);
  }

  const colonnes = [
    { cle: 'titre', libelle: 'Sujet' },
    { cle: 'professeur', libelle: 'Directeur de these' },
    { cle: 'date', libelle: 'Postule le' },
    {
      cle: 'actions',
      libelle: '',
      rendu: (ligne) => (
        <Stack direction="row" spacing={1}>
          <Button size="small" onClick={() => setDetail(ligne)}>Detail</Button>
          <Button size="small" color="error" onClick={() => setARetirer(ligne)}>Retirer</Button>
        </Stack>
      ),
    },
  ];

  return (
    <Paper sx={{ p: 3 }}>
      <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
        <Typography variant="h5">Mes sujets choisis</Typography>
        <Chip label={`${candidatures.length} / 3`} color="primary" size="small" />
      </Stack>

      <Alert type="info" message={message} onFermer={() => setMessage('')} />

      <DataTable
        colonnes={colonnes}
        lignes={candidatures}
        messageVide="Vous n avez postule a aucun sujet."
      />

      <Modal
        ouvert={Boolean(detail)}
        titre={detail?.titre}
        onFermer={() => setDetail(null)}
        actions={<Button onClick={() => setDetail(null)}>Fermer</Button>}
      >
        <Typography variant="subtitle2" gutterBottom>Directeur de these</Typography>
        <Typography paragraph>{detail?.professeur}</Typography>
        <Typography variant="subtitle2" gutterBottom>Description</Typography>
        <Typography>{detail?.description}</Typography>
      </Modal>

      <ConfirmDialog
        ouvert={Boolean(aRetirer)}
        titre="Retirer cette candidature ?"
        message={`Voulez-vous vraiment retirer votre candidature au sujet "${aRetirer?.titre}" ? Cette action est definitive.`}
        texteConfirmer="Retirer"
        danger
        onConfirmer={confirmerRetrait}
        onAnnuler={() => setARetirer(null)}
      />
    </Paper>
  );
}