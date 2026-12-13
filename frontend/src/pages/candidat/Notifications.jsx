import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import EventIcon from '@mui/icons-material/Event';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

import Alert from '../../components/Alert';
import ConfirmDialog from '../../components/ConfirmDialog';

// En attendant GET /api/get-candidat-notifications/
const NOTIFICATIONS_FICTIVES = [
  { id: 1, type: 'COMMISSION', sujetId: 1,
    sujet: 'Apprentissage profond pour l imagerie medicale',
    texte: 'Entretien le 18/02/2027 a 10h00, salle B12, EST de Fes.', date: '2027-02-01' },
  { id: 2, type: 'RESULTAT', sujetId: 1, liste: 'principale',
    sujet: 'Apprentissage profond pour l imagerie medicale',
    texte: 'Vous etes admis sur la liste principale.', date: '2027-03-01' },
  { id: 3, type: 'RESULTAT', sujetId: 3, liste: 'principale',
    sujet: 'Securite des applications web',
    texte: 'Vous etes admis sur la liste principale.', date: '2027-03-01' },
];

export default function Notifications() {
  const { t } = useTranslation();
  const [notifications, setNotifications] = useState(NOTIFICATIONS_FICTIVES);
  const [aInscrire, setAInscrire] = useState(null);
  const [message, setMessage] = useState('');

  // Regle du prof : un sujet = un candidat. S inscrire libere les autres admissions.
  function confirmerInscription() {
    setNotifications((liste) =>
      liste.filter((n) => n.type !== 'RESULTAT' || n.sujetId === aInscrire.sujetId)
    );
    setMessage(aInscrire.sujet);
    setAInscrire(null);
  }

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        {t('candidat.notifications', 'Mes notifications')}
      </Typography>

      <Alert type="success" message={message} onFermer={() => setMessage('')} />

      {notifications.length === 0 && (
        <Typography color="text.secondary">
          {t('candidat.pages.notifications_vide', 'Aucune notification.')}
        </Typography>
      )}

      <Stack spacing={2}>
        {notifications.map((notif) => {
          const estResultat = notif.type === 'RESULTAT';
          return (
            <Card key={notif.id} variant="outlined">
              <CardContent>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1 }}>
                  {estResultat ? <CheckCircleIcon color="success" /> : <EventIcon color="primary" />}
                  <Chip
                    size="small"
                    color={estResultat ? 'success' : 'primary'}
                    label={estResultat
                      ? t('candidat.pages.resultat', 'Resultat')
                      : t('candidat.pages.convocation', 'Convocation')}
                  />
                  <Typography variant="caption" color="text.secondary" sx={{ flexGrow: 1 }}>
                    {notif.date}
                  </Typography>
                </Stack>

                <Typography variant="subtitle2">{notif.sujet}</Typography>
                <Typography color="text.secondary" sx={{ mb: estResultat ? 2 : 0 }}>
                  {notif.texte}
                </Typography>

                {estResultat && (
                  <>
                    <Chip
                      size="small"
                      sx={{ mb: 2 }}
                      label={t('candidat.notifications_details.liste_principale', 'Liste principale')}
                    />
                    <div>
                      <Button variant="contained" onClick={() => setAInscrire(notif)}>
                        {t('candidat.pages.s_inscrire', 'S inscrire')}
                      </Button>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          );
        })}
      </Stack>

      <ConfirmDialog
        ouvert={Boolean(aInscrire)}
        titre={t('candidat.pages.s_inscrire', 'S inscrire')}
        message={t('candidat.pages.inscription_attention', '')}
        texteConfirmer={t('commun.confirmer', 'Confirmer')}
        onConfirmer={confirmerInscription}
        onAnnuler={() => setAInscrire(null)}
      />
    </Paper>
  );
}