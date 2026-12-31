import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import EventIcon from '@mui/icons-material/Event';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

import Alert from '../../components/Alert';
import ConfirmDialog from '../../components/ConfirmDialog';
import { getMesNotifications, sInscrire } from '../../api/candidatApi';
import { messageErreur } from '../../api/axios';
import useActualisation from '../../hooks/useActualisation';

export default function Notifications() {
  const { t } = useTranslation();
  const [notifications, setNotifications] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [aInscrire, setAInscrire] = useState(null);
  const [message, setMessage] = useState('');
  const [erreur, setErreur] = useState('');

  const recharger = useCallback(() => {
    getMesNotifications()
      .then(setNotifications)
      .catch((e) => setErreur(messageErreur(e)))
      .finally(() => setChargement(false));
  }, []);

  useEffect(() => { recharger(); }, [recharger]);
  useActualisation(recharger);

  // Regle du prof : un sujet = un candidat. C est le backend qui l applique :
  // s inscrire ici retire automatiquement mes candidatures sur les autres sujets.
  function confirmerInscription() {
    const notif = aInscrire;
    setAInscrire(null);
    setErreur('');
    sInscrire(notif.sujet.id)
      .then(() => {
        setMessage(t('candidat.pages.inscription_enregistree', 'Votre inscription a ete enregistree.'));
        recharger();
      })
      .catch((e) => setErreur(messageErreur(e)));
  }

  const dejaInscrit = notifications.some((notif) => notif.inscrit);

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        {t('candidat.notifications', 'Mes notifications')}
      </Typography>

      <Alert type="success" message={message} onFermer={() => setMessage('')} />
      <Alert type="error" message={erreur} onFermer={() => setErreur('')} />

      {chargement && <LinearProgress sx={{ mb: 1 }} />}

      {!chargement && notifications.length === 0 && (
        <Typography color="text.secondary">
          {t('candidat.pages.notifications_vide', 'Aucune notification.')}
        </Typography>
      )}

      <Stack spacing={2}>
        {notifications.map((notif) => {
          const estResultat = notif.type === 'RESULTAT';
          const enAttente = notif.decision === 'LA';
          const commission = notif.commission;
          return (
            <Card key={notif.id} variant="outlined">
              <CardContent>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1 }}>
                  {estResultat ? <CheckCircleIcon color="success" /> : <EventIcon color="primary" />}
                  <Chip
                    size="small"
                    color={!estResultat ? 'primary' : enAttente ? 'warning' : 'success'}
                    label={estResultat
                      ? t(`candidat.pages.${{ LP: 'admis_lp', LA: 'admis_la' }[notif.decision] ?? 'resultat'}`)
                      : t('candidat.pages.convocation', 'Convocation')}
                  />
                  {commission?.dateCommission && (
                    <Typography variant="caption" color="text.secondary" sx={{ flexGrow: 1 }}>
                      {commission.dateCommission}
                      {commission.heure ? ` \u2014 ${commission.heure}` : ''}
                      {commission.lieu ? ` \u2014 ${commission.lieu}` : ''}
                    </Typography>
                  )}
                </Stack>

                <Typography variant="subtitle2">{notif.sujet?.titre ?? '\u2014'}</Typography>
                <Typography color="text.secondary" sx={{ mb: estResultat ? 2 : 0 }}>
                  {notif.sujet?.professeur
                    ? `${notif.sujet.professeur.prenom ?? ''} ${notif.sujet.professeur.nom ?? ''}`.trim()
                    : ''}
                </Typography>

                {estResultat && enAttente && (
                  <Typography>{t('candidat.pages.explication_la')}</Typography>
                )}
                {estResultat && notif.inscrit && (
                  <Typography sx={{ fontWeight: 600 }}>{t('candidat.pages.deja_inscrit')}</Typography>
                )}
                {estResultat && notif.decision === 'LP' && !dejaInscrit && (
                  <Button variant="contained" onClick={() => setAInscrire(notif)}>
                    {t('candidat.pages.s_inscrire', 'S inscrire')}
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}
      </Stack>

      <ConfirmDialog
        ouvert={Boolean(aInscrire)}
        titre={t('candidat.pages.s_inscrire', 'S inscrire')}
        message={t(
          'candidat.pages.inscription_attention',
          'En vous inscrivant sur ce sujet, vos candidatures sur les autres sujets seront retirees.',
        )}
        texteConfirmer={t('commun.confirmer', 'Confirmer')}
        onConfirmer={confirmerInscription}
        onAnnuler={() => setAInscrire(null)}
      />
    </Paper>
  );
}
