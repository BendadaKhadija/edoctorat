import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { getCalendrier } from '../../api/publicApi';
import { commissionsAVenir, dateCourte } from './alertes';
import { BarresHorizontales } from './graphiques';
import { etatPeriode } from './statistiques';
import { libelleStatut } from './statuts';
import './espace.css';

/** Cadre d'un bloc. vide : phrase affichée quand il n'y a rien à montrer. */
export function Bloc({ titre, sousTitre, chemin, chargement = false, vide, children }) {
  return (
    <Paper component="section" variant="outlined" sx={{ p: { xs: 2, sm: 3 }, height: '100%' }}>
      <Stack direction="row" spacing={2} sx={{ justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
        <Box>
          <Typography component="h2" variant="h6">{titre}</Typography>
          {sousTitre && <Typography variant="body2" color="text.secondary">{sousTitre}</Typography>}
        </Box>
        {chemin && <Button component={Link} to={chemin} size="small" sx={{ flexShrink: 0 }}>Voir tout</Button>}
      </Stack>
      {chargement && [80, 65, 90].map((largeur) => <Skeleton key={largeur} width={`${largeur}%`} height={36} />)}
      {!chargement && vide && <Typography color="text.secondary">{vide}</Typography>}
      {!chargement && !vide && children}
    </Paper>
  );
}

export function RepartitionDecisions({ titre, decisions, chemin, chargement }) {
  const donnees = ['LP', 'LA', 'AUCUN', 'REJETE', 'ABSENT', null]
    .map((code) => ({ libelle: libelleStatut(code), nombre: decisions.filter((d) => (d ?? null) === code).length }))
    .filter(({ nombre }) => nombre > 0);
  return (
    <Bloc titre={titre} sousTitre="Nombre de candidatures" chemin={chemin} chargement={chargement} vide={!donnees.length && 'Aucune candidature pour le moment.'}>
      <BarresHorizontales donnees={donnees} />
    </Bloc>
  );
}

export function ProchainesCommissions({ commissions, chemin, chargement }) {
  const prochaines = commissionsAVenir(commissions, undefined, 365).slice(0, 4);
  return (
    <Bloc titre="Prochaines commissions" chemin={chemin} chargement={chargement} vide={!prochaines.length && 'Aucune commission à venir.'}>
      <Stack spacing={2}>
        {prochaines.map((commission) => {
          const { jours } = etatPeriode({ dateDebut: commission.dateCommission, dateFin: commission.dateCommission });
          return (
            <Stack key={commission.id} direction="row" spacing={2}>
              <Box sx={{ width: 96, flexShrink: 0 }}>
                <Typography variant="body2" sx={{ fontWeight: 650 }}>{dateCourte(commission.dateCommission)}</Typography>
                <Typography variant="body2" color="text.secondary">{commission.heure?.slice(0, 5) ?? '—'}</Typography>
              </Box>
              <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{commission.lieu || 'Lieu non renseigné'}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {commission.sujets?.length ? commission.sujets.map((s) => s.titre).join(' · ') : 'Aucun sujet'}
                </Typography>
              </Box>
              <Chip size="small" variant="outlined" color="primary" label={jours ? `J-${jours}` : "Aujourd'hui"} sx={{ flexShrink: 0 }} />
            </Stack>
          );
        })}
      </Stack>
    </Bloc>
  );
}

/** alertes : [{ id, titre, detail, chemin }] (voir alertes.js) */
export function AFaire({ alertes, chargement }) {
  return (
    <Bloc titre="À faire" chargement={chargement}>
      {!alertes.length && (
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <CheckCircleOutlinedIcon color="success" />
          <Typography>Tout est à jour.</Typography>
        </Stack>
      )}
      <List disablePadding>
        {alertes.slice(0, 5).map((alerte) => (
          <ListItemButton key={alerte.id} component={Link} to={alerte.chemin} sx={{ borderRadius: 2, px: 1.5 }}>
            <ListItemText primary={alerte.titre} secondary={alerte.detail} slotProps={{ primary: { sx: { fontWeight: 600 } } }} />
            <ArrowForwardIcon fontSize="small" color="primary" />
          </ListItemButton>
        ))}
      </List>
    </Bloc>
  );
}

const ETATS = {
  ouverte: { libelle: 'Ouverte', couleur: 'success' },
  a_venir: { libelle: 'À venir', couleur: 'default' },
  terminee: { libelle: 'Terminée', couleur: 'default' },
};

function delai({ etat, jours }) {
  if (etat === 'terminee') return 'Période close';
  if (etat === 'a_venir') return `Ouvre dans ${jours} jour${jours > 1 ? 's' : ''}`;
  return jours ? `Se termine dans ${jours} jour${jours > 1 ? 's' : ''}` : 'Dernier jour';
}

/** Les périodes fixées par le directeur de pôle, avec leur avancement aujourd'hui. */
export function Campagne() {
  const [periodes, setPeriodes] = useState(null);
  const [echec, setEchec] = useState(false);

  useEffect(() => {
    let actif = true;
    getCalendrier().then((lignes) => { if (actif) setPeriodes(lignes); }).catch(() => { if (actif) setEchec(true); });
    return () => { actif = false; };
  }, []);

  return (
    <Bloc
      titre="Campagne de doctorat"
      sousTitre="Les étapes et leurs dates limites"
      chargement={!periodes && !echec}
      vide={echec ? 'Le calendrier n’est pas disponible.' : periodes && !periodes.length && 'Le calendrier n’est pas encore fixé.'}
    >
      <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none', display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: `repeat(${periodes?.length || 1}, 1fr)` } }}>
        {periodes?.map((periode, n) => {
          const situation = etatPeriode(periode);
          const { libelle, couleur } = ETATS[situation.etat];
          return (
            <Box component="li" key={periode.id}>
              <Chip size="small" color={couleur} variant={situation.etat === 'ouverte' ? 'filled' : 'outlined'} label={libelle} className={situation.etat === 'ouverte' ? 'es-ouverte' : ''} />
              <Typography variant="body2" sx={{ mt: 1, fontWeight: 650 }}>{periode.action}</Typography>
              <Typography variant="caption" color="text.secondary" component="p">
                {dateCourte(periode.dateDebut)} au {dateCourte(periode.dateFin)}
              </Typography>
              <Box aria-hidden="true" sx={{ my: 1, height: 6, borderRadius: 1, bgcolor: 'action.hover', overflow: 'hidden' }}>
                <Box className="es-barre" style={{ '--n': n }} sx={{ height: '100%', width: `${situation.avancement * 100}%`, bgcolor: 'primary.main' }} />
              </Box>
              <Typography variant="caption">{delai(situation)}</Typography>
            </Box>
          );
        })}
      </Box>
    </Bloc>
  );
}
