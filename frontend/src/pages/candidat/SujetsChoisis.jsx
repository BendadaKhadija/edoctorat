import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import Alert from '../../components/Alert';
import ConfirmDialog from '../../components/ConfirmDialog';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import { getMesCandidatures, retirerCandidature } from '../../api/candidatApi';
import { messageErreur } from '../../api/axios';

export default function SujetsChoisis() {
  const { t } = useTranslation();
  const [candidatures, setCandidatures] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [detail, setDetail] = useState(null);
  const [aRetirer, setARetirer] = useState(null);
  const [message, setMessage] = useState('');
  const [erreur, setErreur] = useState('');

  const recharger = useCallback(() => {
    setChargement(true);
    getMesCandidatures()
      .then(setCandidatures)
      .catch((e) => setErreur(messageErreur(e)))
      .finally(() => setChargement(false));
  }, []);

  useEffect(() => { recharger(); }, [recharger]);

  function confirmerRetrait() {
    const candidatureId = aRetirer.id;   // l id de la candidature, pas celui du sujet
    setARetirer(null);
    retirerCandidature(candidatureId)
      .then(() => {
        setMessage(t('candidat.pages.candidature_retiree', 'Votre candidature a ete retiree.'));
        recharger();
      })
      .catch((e) => setErreur(messageErreur(e)));
  }

  const colonnes = [
    {
      cle: 'titre',
      libelle: t('candidat.parcours_.sujet', 'Sujet'),
      rendu: (c) => c.sujet.titre,
    },
    {
      cle: 'professeur',
      libelle: t('candidat.parcours_.professeur', 'Directeur de these'),
      rendu: (c) => `${c.sujet.professeur?.prenom ?? ''} ${c.sujet.professeur?.nom ?? ''}`.trim() || '—',
    },
    {
      cle: 'formation',
      libelle: t('candidat.parcours_.formation doctorale', 'Formation doctorale'),
      rendu: (c) => c.sujet.formationDoctorale?.titre ?? '—',
    },
    {
      cle: 'actions',
      libelle: t('candidat.parcours_.action', 'Action'),
      rendu: (c) => (
        <Stack direction="row" spacing={1}>
          <Button size="small" onClick={() => setDetail(c.sujet)}>
            {t('commun.detail', 'Detail')}
          </Button>
          <Button size="small" color="error" onClick={() => setARetirer(c)}>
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
      <Alert type="error" message={erreur} onFermer={() => setErreur('')} />

      {chargement && <LinearProgress sx={{ mb: 1 }} />}

      <DataTable
        colonnes={colonnes}
        lignes={candidatures}
        messageVide={t('candidat.pages.aucune_candidature', 'Vous n avez postule a aucun sujet.')}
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
        <Typography paragraph>
          {`${detail?.professeur?.prenom ?? ''} ${detail?.professeur?.nom ?? ''}`.trim()}
        </Typography>
        <Typography variant="subtitle2" gutterBottom>
          {t('commun.description', 'Description')}
        </Typography>
        <Typography>{detail?.description ?? '—'}</Typography>
      </Modal>

      <ConfirmDialog
        ouvert={Boolean(aRetirer)}
        titre={t('commun.retirer', 'Retirer')}
        message={aRetirer?.sujet?.titre}
        texteConfirmer={t('commun.retirer', 'Retirer')}
        danger
        onConfirmer={confirmerRetrait}
        onAnnuler={() => setARetirer(null)}
      />
    </Paper>
  );
}