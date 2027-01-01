import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import Alert from '../../components/Alert';
import Hublot from '../../components/hublots/Hublot';
import { getMesCandidatures, getMesNotifications, getMonParcours } from '../../api/candidatApi';
import { getCalendrier } from '../../api/publicApi';
import { cleDelai, etapesDuCandidat, etatEtape, joursAAfficher } from './echeances';
import { messageErreur } from '../../api/axios';

/** Regle metier du professeur : trois candidatures au maximum. */
const MAX_CANDIDATURES = 3;

/** AAAA-MM-JJ d aujourd hui, pour comparer aux dates du calendrier (memes chaines). */
function aujourdhui() {
  return new Date().toISOString().slice(0, 10);
}

/** Un chiffre dans un hublot, avec son libelle. */
function Compteur({ valeur, total, libelle, lien, texteLien }) {
  return (
    <Paper variant="outlined" sx={{ p: 2.5, flex: '1 1 220px' }}>
      <Stack direction="row" sx={{ gap: 2, alignItems: 'center' }}>
        <Hublot taille={72}>
          <Box component="span" sx={{ fontSize: 20, fontWeight: 700 }}>
            {total == null ? valeur : `${valeur}/${total}`}
          </Box>
        </Hublot>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontWeight: 650 }}>{libelle}</Typography>
          {lien && (
            <Button component={RouterLink} to={lien} size="small" sx={{ px: 0, minWidth: 0 }}>
              {texteLien}
            </Button>
          )}
        </Box>
      </Stack>
    </Paper>
  );
}

/** Une etape du calendrier : titre, dates, etat et jours restants. */
function Echeance({ etape, jour, t, formater, libelle }) {
  const etat = etatEtape(etape, jour);
  const couleurs = { a_venir: 'default', en_cours: 'success', termine: 'default' };
  const restants = joursAAfficher(etape, jour);

  return (
    <Box
      component="li"
      sx={{
        borderTop: 1,
        borderColor: 'divider',
        py: 1.75,
        opacity: etat === 'termine' ? 0.55 : 1,
      }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{ gap: 1, justifyContent: 'space-between', alignItems: { sm: 'center' } }}
      >
        <Box>
          <Typography sx={{ fontWeight: 650 }}>{libelle(etape)}</Typography>
          <Typography variant="body2" color="text.secondary">
            {formater(etape.dateDebut)} &ndash; {formater(etape.dateFin)}
          </Typography>
        </Box>
        <Stack direction="row" sx={{ gap: 1, alignItems: 'center', flexShrink: 0 }}>
          {restants != null && (
            <Typography variant="body2" color="text.secondary">
              {t(cleDelai(etat, restants), { n: restants })}
            </Typography>
          )}
          <Chip
            size="small"
            color={couleurs[etat]}
            variant={etat === 'en_cours' ? 'filled' : 'outlined'}
            label={t(`candidat.tableau.etat_${etat}`)}
          />
        </Stack>
      </Stack>
    </Box>
  );
}

/**
 * /candidat : la page d accueil du candidat.
 * Elle ne fait que lire : candidatures, notifications, diplomes et calendrier.
 */
export default function TableauDeBord() {
  const { t, i18n } = useTranslation();

  const [candidatures, setCandidatures] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [diplomes, setDiplomes] = useState([]);
  const [etapes, setEtapes] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    let actif = true;
    Promise.all([getMesCandidatures(), getMesNotifications(), getMonParcours(), getCalendrier()])
      .then(([mesCandidatures, mesNotifications, monParcours, calendrier]) => {
        if (!actif) return;
        setCandidatures(mesCandidatures ?? []);
        setNotifications(mesNotifications ?? []);
        setDiplomes(monParcours ?? []);
        setEtapes(calendrier ?? []);
      })
      .catch((e) => actif && setErreur(messageErreur(e)))
      .finally(() => actif && setChargement(false));
    return () => { actif = false; };
  }, []);

  const jour = aujourdhui();
  const formater = (date) => new Date(date).toLocaleDateString(i18n.language === 'ar' ? 'ar-MA' : 'fr-FR');
  // Le calendrier vient de la base : en arabe on prend actionAr quand il est rempli.
  const libelle = (etape) => (i18n.language === 'ar' && etape.actionAr) || etape.action;

  const mesEtapes = etapesDuCandidat(etapes, jour);

  const resultats = notifications.filter((n) => n.type === 'RESULTAT').length;

  return (
    <>
      <Typography variant="h4" component="h1" sx={{ mb: 3 }}>
        {t('candidat.tableau.titre', 'Tableau de bord')}
      </Typography>

      <Alert type="error" message={erreur} onFermer={() => setErreur('')} />
      {chargement && <LinearProgress sx={{ mb: 2 }} />}

      <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 2, mb: 3 }}>
        <Compteur
          valeur={candidatures.length}
          total={MAX_CANDIDATURES}
          libelle={t('candidat.tableau.candidatures_envoyees', 'Candidatures envoyees')}
          lien="/candidat/sujets-choisis"
          texteLien={t('candidat.sujets_choisis', 'Sujets choisis')}
        />
        <Compteur
          valeur={resultats}
          libelle={t('candidat.tableau.resultats_publies', 'Resultats publies')}
          lien="/candidat/notifications"
          texteLien={t('candidat.notifications', 'Notifications')}
        />
        <Compteur
          valeur={diplomes.length}
          libelle={t('candidat.tableau.diplomes_enregistres', 'Diplomes enregistres')}
          lien="/candidat/parcours"
          texteLien={t('candidat.parcours.parcours', 'Mon parcours')}
        />
      </Stack>

      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 }, mb: 3 }}>
        <Stack
          direction="row"
          sx={{ gap: 2, justifyContent: 'space-between', alignItems: 'center', mb: 1 }}
        >
          <Typography variant="h6" component="h2">
            {t('candidat.tableau.mes_candidatures', 'Mes candidatures')}
          </Typography>
          <Button component={RouterLink} to="/candidat/postuler" size="small" variant="outlined">
            {t('candidat.postuler', 'Postuler')}
          </Button>
        </Stack>

        {candidatures.length === 0 && !chargement && (
          <Typography color="text.secondary">
            {t('candidat.pages.aucune_candidature', 'Vous n avez postule a aucun sujet.')}
          </Typography>
        )}

        <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
          {candidatures.map((c) => (
            <Box component="li" key={c.id} sx={{ borderTop: 1, borderColor: 'divider', py: 1.75 }}>
              <Typography sx={{ fontWeight: 650 }}>{c.sujet?.titre}</Typography>
              <Typography variant="body2" color="text.secondary">
                {[
                  `${c.sujet?.professeur?.prenom ?? ''} ${c.sujet?.professeur?.nom ?? ''}`.trim(),
                  c.sujet?.formationDoctorale?.titre,
                ].filter(Boolean).join(' \u00b7 ')}
              </Typography>
            </Box>
          ))}
        </Box>

        {candidatures.length >= MAX_CANDIDATURES && (
          <Typography variant="body2" sx={{ mt: 2 }} color="text.secondary">
            {t('candidat.tableau.maximum_atteint', { n: MAX_CANDIDATURES })}
          </Typography>
        )}
      </Paper>

      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
        <Typography variant="h6" component="h2" sx={{ mb: 1 }}>
          {t('candidat.tableau.echeances', 'Mes echeances')}
        </Typography>

        {mesEtapes.length === 0 && !chargement && (
          <Typography color="text.secondary">
            {t('candidat.tableau.aucune_echeance', 'Aucune date pour le moment.')}
          </Typography>
        )}

        <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
          {mesEtapes.map((etape) => (
            <Echeance key={etape.id} etape={etape} jour={jour} t={t} formater={formater} libelle={libelle} />
          ))}
        </Box>
      </Paper>
    </>
  );
}
