import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import EventNoteOutlinedIcon from '@mui/icons-material/EventNoteOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import HowToRegOutlinedIcon from '@mui/icons-material/HowToRegOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import Alert from '@mui/material/Alert';
import Grid from '@mui/material/Grid';

import {
  getCandidatsLabo, getCommissions, getInscritsLabo, getProfesseursLabo, getResultatsLabo, getSujetsLabo,
} from '../../api/laboApi';
import { ProchainesCommissions, RepartitionDecisions } from '../personnel/BlocsTableauDeBord';
import CarteStatistique from '../personnel/CarteStatistique';
import useListe from '../personnel/useListe';
import PageLabo from './PageLabo';

const ECHEC = 'Certaines statistiques ne sont pas disponibles.';

export default function TableauDeBordLabo() {
  const professeurs = useListe(getProfesseursLabo, ECHEC);
  const sujets = useListe(getSujetsLabo, ECHEC);
  const candidats = useListe(getCandidatsLabo, ECHEC);
  const commissions = useListe(getCommissions, ECHEC);
  const resultats = useListe(getResultatsLabo, ECHEC);
  const inscrits = useListe(getInscritsLabo, ECHEC);
  const erreur = [professeurs, sujets, candidats, commissions, resultats, inscrits].find((liste) => liste.erreur)?.erreur;
  const nombre = (liste, valeur = liste.lignes.length) => {
    if (liste.chargement) return undefined;
    return liste.erreur ? '—' : valeur;
  };

  const cartes = [
    { titre: 'Professeurs du laboratoire', valeur: nombre(professeurs), icone: <SchoolOutlinedIcon />, chemin: '/directeur-labo/commissions' },
    { titre: 'Sujets', valeur: nombre(sujets), icone: <MenuBookOutlinedIcon />, chemin: '/directeur-labo/sujets' },
    { titre: 'Candidats', valeur: nombre(candidats, new Set(candidats.lignes.map((c) => c.candidat?.id)).size), icone: <GroupsOutlinedIcon />, chemin: '/directeur-labo/candidats', couleur: 'success' },
    { titre: 'Commissions', valeur: nombre(commissions), icone: <EventNoteOutlinedIcon />, chemin: '/directeur-labo/commissions', couleur: 'secondary' },
    { titre: 'Résultats à valider', valeur: nombre(resultats, resultats.lignes.filter((r) => r.decision && !r.valider).length), icone: <AssessmentOutlinedIcon />, chemin: '/directeur-labo/resultats', couleur: 'warning' },
    { titre: 'Candidats inscrits', valeur: nombre(inscrits), icone: <HowToRegOutlinedIcon />, chemin: '/directeur-labo/inscrits', couleur: 'info' },
  ];

  return (
    <PageLabo
      icone={<DashboardOutlinedIcon />}
      titre="Tableau de bord"
      description="L’activité de votre laboratoire : sujets, commissions, candidats et résultats."
    >
      {erreur && <Alert severity="error">{erreur}</Alert>}
      <Grid container spacing={2}>
        {cartes.map((carte) => (
          <Grid key={carte.titre} size={{ xs: 12, sm: 6, lg: 4 }}><CarteStatistique {...carte} /></Grid>
        ))}
      </Grid>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <ProchainesCommissions commissions={commissions.lignes} chemin="/directeur-labo/commissions" />
        </Grid>
        <Grid size={{ xs: 12, lg: 5 }}>
          <RepartitionDecisions
            titre="Candidatures par décision"
            decisions={candidats.lignes.map((c) => c.resultat?.decision)}
            chemin="/directeur-labo/resultats"
          />
        </Grid>
      </Grid>
    </PageLabo>
  );
}
