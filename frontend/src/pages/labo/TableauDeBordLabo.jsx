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
import { alertesLabo } from '../personnel/alertes';
import {
  AFaire, Bloc, Campagne, ProchainesCommissions, RepartitionDecisions,
} from '../personnel/BlocsTableauDeBord';
import CarteStatistique from '../personnel/CarteStatistique';
import { BarresHorizontales, Colonnes } from '../personnel/graphiques';
import { anneeUniversitaire, classer, compterPar } from '../personnel/statistiques';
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

  const parProfesseur = classer(compterPar(candidats.lignes, (c) => c.professeur));
  const parAnnee = compterPar(inscrits.lignes, (i) => i.dateDiposeDossier && anneeUniversitaire(i.dateDiposeDossier))
    .sort((a, b) => a.libelle.localeCompare(b.libelle)).slice(-6);

  const cartes = [
    { titre: 'Professeurs du laboratoire', valeur: nombre(professeurs), icone: <SchoolOutlinedIcon />, chemin: '/directeur-labo/professeurs', couleur: 'emeraude' },
    { titre: 'Sujets', valeur: nombre(sujets), icone: <MenuBookOutlinedIcon />, chemin: '/directeur-labo/sujets' },
    { titre: 'Candidats', valeur: nombre(candidats, new Set(candidats.lignes.map((c) => c.candidat?.id)).size), icone: <GroupsOutlinedIcon />, chemin: '/directeur-labo/candidats', couleur: 'terre' },
    { titre: 'Commissions', valeur: nombre(commissions), icone: <EventNoteOutlinedIcon />, chemin: '/directeur-labo/commissions', couleur: 'aubergine' },
    { titre: 'Résultats à valider', valeur: nombre(resultats, resultats.lignes.filter((r) => r.decision && !r.valider).length), icone: <AssessmentOutlinedIcon />, chemin: '/directeur-labo/resultats', couleur: 'grenat' },
    { titre: 'Candidats inscrits', valeur: nombre(inscrits), icone: <HowToRegOutlinedIcon />, chemin: '/directeur-labo/inscrits', couleur: 'petrole' },
  ];

  return (
    <PageLabo
      icone={<DashboardOutlinedIcon />}
      titre="Tableau de bord"
      description="L’activité de votre laboratoire : sujets, commissions, candidats et résultats."
    >
      {erreur && <Alert severity="error">{erreur}</Alert>}
      <Grid container spacing={2}>
        {cartes.map((carte, rang) => (
          <Grid key={carte.titre} size={{ xs: 12, sm: 6, lg: 4 }}><CarteStatistique {...carte} rang={rang} /></Grid>
        ))}
      </Grid>
      <Campagne />
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, lg: 5 }}>
          <AFaire
            alertes={alertesLabo(resultats.lignes, commissions.lignes)}
            chargement={resultats.chargement || commissions.chargement}
          />
        </Grid>
        <Grid size={{ xs: 12, lg: 7 }}>
          <ProchainesCommissions commissions={commissions.lignes} chargement={commissions.chargement} chemin="/directeur-labo/agenda" />
        </Grid>
        <Grid size={{ xs: 12, lg: 5 }}>
          <Bloc titre="Doctorants inscrits" sousTitre="Par année universitaire" chemin="/directeur-labo/inscrits" chargement={inscrits.chargement} vide={!parAnnee.length && 'Aucune inscription pour le moment.'}>
            <Colonnes donnees={parAnnee} />
          </Bloc>
        </Grid>
        <Grid size={{ xs: 12, lg: 7 }}>
          <Bloc titre="Candidatures par professeur" sousTitre="Sujets dirigés dans le laboratoire" chemin="/directeur-labo/professeurs" chargement={candidats.chargement} vide={!parProfesseur.length && 'Aucune candidature pour le moment.'}>
            <BarresHorizontales donnees={parProfesseur} />
          </Bloc>
        </Grid>
        <Grid size={12}>
          <RepartitionDecisions
            titre="Candidatures par décision"
            decisions={candidats.lignes.map((c) => c.resultat?.decision)}
            chargement={candidats.chargement}
            chemin="/directeur-labo/resultats"
          />
        </Grid>
      </Grid>
    </PageLabo>
  );
}
