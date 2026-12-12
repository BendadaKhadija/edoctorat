import { useState } from 'react';
import { useTranslation } from 'react-i18next';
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
  const { t } = useTranslation();
  const [candidatures, setCandidatures] = useState(CANDIDATURES_FICTIVES);
  const [detail, setDetail] = useState(null);
  const [aRetirer, setARetirer] = useState(null);
  const [message, setMessage] = useState('');

  function confirmerRetrait() {
    setCandidatures((liste) => liste.filter((c) => c.id !== aRetirer.id));
    setMessage(aRetirer.titre);
    setARetirer(null);
  }

  const colonnes = [
    { cle: 'titre', libelle: t('candidat.parcours_.sujet', 'Sujet') },
    { cle: 'professeur', libelle: t('candidat.parcours_.professeur', 'Directeur de these') },
    { cle: 'date', libelle: t('candidat.pages.postule_le', 'Postule le') },
    {
      cle: 'actions',
      libelle: t('candidat.parcours_.action', 'Action'),
      rendu: (ligne) => (
        <Stack direction="row" spacing={1}>
          <Button size="small" onClick={() => setDetail(ligne)}>
            {t('commun.detail', 'Detail')}
          </Button>
          <Button size="small" color="error" onClick={() => setARetirer(ligne)}>
            {t('commun.retirer', 'Retirer')}
          </Button>
        </Stack>
      ),
    },
  ];

  return (
    <Paper sx={{ p: 3 }}>
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center', mb: 2 }}>
        <Typography variant="h5">{t('candidat.sujets_choisis', 'Mes sujets choisis')}</Typography>
        <Chip label={`${candidatures.length} / 3`} color="primary" size="small" />
      </Stack>

      <Alert type="info" message={message} onFermer={() => setMessage('')} />

      <DataTable
        colonnes={colonnes}
        lignes={candidatures}
        messageVide={t('commun.aucun_resultat', 'Aucun resultat')}
      />

      <Modal
        ouvert={Boolean(detail)}
        titre={detail?.titre}
        onFermer={() => setDetail(null)}
        actions={<Button onClick={() => setDetail(null)}>{t('commun.fermer', 'Fermer')}</Button>}
      >
        <Typography variant="subtitle2" gutterBottom>
          {t('candidat.parcours_.professeur', 'Directeur de these')}
        </Typography>
        <Typography paragraph>{detail?.professeur}</Typography>
        <Typography variant="subtitle2" gutterBottom>
          {t('commun.description', 'Description')}
        </Typography>
        <Typography>{detail?.description}</Typography>
      </Modal>

      <ConfirmDialog
        ouvert={Boolean(aRetirer)}
        titre={t('commun.retirer', 'Retirer')}
        message={aRetirer?.titre}
        texteConfirmer={t('commun.retirer', 'Retirer')}
        danger
        onConfirmer={confirmerRetrait}
        onAnnuler={() => setARetirer(null)}
      />
    </Paper>
  );
}