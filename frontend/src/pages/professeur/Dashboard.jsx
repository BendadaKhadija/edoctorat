import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import EventNoteOutlinedIcon from '@mui/icons-material/EventNoteOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import HowToRegOutlinedIcon from '@mui/icons-material/HowToRegOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import Alert from '@mui/material/Alert';
import Grid from '@mui/material/Grid';

import {
  getCandidatsProfesseur, getCommissionsProfesseur, getInscriptionsProfesseur, getSujetsProfesseur,
} from '../../api/professeurApi';
import useAuth from '../../auth/useAuth';
import { ProchainesCommissions, RepartitionDecisions } from '../personnel/BlocsTableauDeBord';
import CarteStatistique from '../personnel/CarteStatistique';
import useListe from '../personnel/useListe';
import { PageProfesseur } from './PageProfesseur';

const ECHEC = 'Certaines statistiques ne sont pas disponibles.';

export default function Dashboard() {
  const { utilisateur } = useAuth();
  const sujets = useListe(getSujetsProfesseur, ECHEC);
  const candidats = useListe(getCandidatsProfesseur, ECHEC);
  const commissions = useListe(getCommissionsProfesseur, ECHEC);
  const inscriptions = useListe(getInscriptionsProfesseur, ECHEC);
  const erreur = [sujets, candidats, commissions, inscriptions].find((liste) => liste.erreur)?.erreur;
  const nombre = (liste, valeur) => {
    if (liste.chargement) return undefined;
    return liste.erreur ? '—' : valeur;
  };
  // Un candidat peut postuler à plusieurs sujets : on le compte une fois
  const candidatsDistincts = new Set(candidats.lignes.map((c) => c.candidat?.id)).size;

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
        {cartes.map((carte) => (
          <Grid key={carte.chemin} size={{ xs: 12, sm: 6, lg: 3 }}><CarteStatistique {...carte} /></Grid>
        ))}
      </Grid>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <ProchainesCommissions commissions={commissions.lignes} chemin="/professeur/commissions" />
        </Grid>
        <Grid size={{ xs: 12, lg: 5 }}>
          <RepartitionDecisions
            titre="Mes candidatures par décision"
            decisions={candidats.lignes.map((c) => c.resultat?.decision)}
            chemin="/professeur/candidats"
          />
        </Grid>
      </Grid>
    </PageProfesseur>
  );
}
