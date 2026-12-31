import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import EventNoteOutlinedIcon from '@mui/icons-material/EventNoteOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import HowToRegOutlinedIcon from '@mui/icons-material/HowToRegOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import Alert from '@mui/material/Alert';
import Grid from '@mui/material/Grid';

import {
  getCandidatsProfesseur, getCommissionsProfesseur, getEvaluationsProfesseur, getInscriptionsProfesseur, getSujetsProfesseur,
} from '../../api/professeurApi';
import useAuth from '../../auth/useAuth';
import { alertesProfesseur } from '../personnel/alertes';
import {
  AFaire, Bloc, Campagne, ProchainesCommissions, RepartitionDecisions,
} from '../personnel/BlocsTableauDeBord';
import CarteStatistique from '../personnel/CarteStatistique';
import { BarresHorizontales } from '../personnel/graphiques';
import { classer, compterPar } from '../personnel/statistiques';
import useListe from '../personnel/useListe';
import { PageProfesseur } from './PageProfesseur';

const ECHEC = 'Certaines statistiques ne sont pas disponibles.';

export default function Dashboard() {
  const { utilisateur } = useAuth();
  const sujets = useListe(getSujetsProfesseur, ECHEC);
  const candidats = useListe(getCandidatsProfesseur, ECHEC);
  const commissions = useListe(getCommissionsProfesseur, ECHEC);
  const inscriptions = useListe(getInscriptionsProfesseur, ECHEC);
  const evaluations = useListe(getEvaluationsProfesseur, ECHEC);
  const erreur = [evaluations, sujets, candidats, commissions, inscriptions].find((liste) => liste.erreur)?.erreur;
  const nombre = (liste, valeur) => {
    if (liste.chargement) return undefined;
    return liste.erreur ? '—' : valeur;
  };
  // Un candidat peut postuler à plusieurs sujets : on le compte une fois
  const candidatsDistincts = new Set(candidats.lignes.map((c) => c.candidat?.id)).size;

  const mesSujets = new Set(sujets.lignes.map((s) => s.id));
  const parSujet = classer(compterPar(candidats.lignes.filter((c) => mesSujets.has(c.sujet?.id)), (c) => c.sujet.titre));

  const cartes = [
    { titre: 'Mes sujets', valeur: nombre(sujets, sujets.lignes.length), icone: <MenuBookOutlinedIcon />, chemin: '/professeur/sujets' },
    { titre: 'Mes candidats', valeur: nombre(candidats, candidatsDistincts), icone: <GroupsOutlinedIcon />, chemin: '/professeur/candidats', couleur: 'success' },
    { titre: 'Mes commissions', valeur: nombre(commissions, commissions.lignes.length), icone: <EventNoteOutlinedIcon />, chemin: '/professeur/commissions', couleur: 'secondary' },
    { titre: 'Mes inscriptions', valeur: nombre(inscriptions, inscriptions.lignes.length), icone: <HowToRegOutlinedIcon />, chemin: '/professeur/inscriptions', couleur: 'info' },
  ];

  return (
    <PageProfesseur
      icone={<DashboardOutlinedIcon />}
      titre={`Bienvenue, ${[utilisateur?.prenom, utilisateur?.nom].filter(Boolean).join(' ')}`}
      description="Vos sujets, vos candidats et vos commissions en un coup d’œil."
    >
      {erreur && <Alert severity="error">{erreur}</Alert>}
      <Grid container spacing={2}>
        {cartes.map((carte, rang) => (
          <Grid key={carte.chemin} size={{ xs: 12, sm: 6, lg: 3 }}><CarteStatistique {...carte} rang={rang} /></Grid>
        ))}
      </Grid>
      <Campagne />
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, lg: 5 }}>
          <AFaire
            alertes={alertesProfesseur(evaluations.lignes, commissions.lignes)}
            chargement={evaluations.chargement || commissions.chargement}
          />
        </Grid>
        <Grid size={{ xs: 12, lg: 7 }}>
          <ProchainesCommissions commissions={commissions.lignes} chargement={commissions.chargement} chemin="/professeur/agenda" />
        </Grid>
        <Grid size={{ xs: 12, lg: 7 }}>
          <Bloc titre="Mes sujets les plus demandés" sousTitre="Nombre de candidatures" chemin="/professeur/sujets" chargement={candidats.chargement} vide={!parSujet.length && 'Aucune candidature pour le moment.'}>
            <BarresHorizontales donnees={parSujet} />
          </Bloc>
        </Grid>
        <Grid size={{ xs: 12, lg: 5 }}>
          <RepartitionDecisions
            titre="Candidatures par décision"
            decisions={candidats.lignes.map((c) => c.resultat?.decision)}
            chargement={candidats.chargement}
            chemin="/professeur/candidats"
          />
        </Grid>
      </Grid>
    </PageProfesseur>
  );
}
