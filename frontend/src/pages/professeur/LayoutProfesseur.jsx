import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import EventNoteOutlinedIcon from '@mui/icons-material/EventNoteOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import HowToRegOutlinedIcon from '@mui/icons-material/HowToRegOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';

import { getCandidatsProfesseur, getCommissionsProfesseur, getEvaluationsProfesseur, getSujetsProfesseur } from '../../api/professeurApi';
import { alertesCandidatures, alertesProfesseur } from '../personnel/alertes';
import { lireVues, marquerVues } from '../personnel/candidaturesVues';
import { contenusRecherche } from '../personnel/contenusRecherche';
import EspaceLayout from '../personnel/EspaceLayout';
import { chargerToutesLesPages } from './pagination';

// Ordre demandé par le professeur, puis le suivi des candidats
const sections = [
  {
    liens: [
      { chemin: '/professeur/tableau-de-bord', libelle: 'Tableau de bord', icone: <DashboardOutlinedIcon /> },
      { chemin: '/professeur/profil', libelle: 'Mon profil', icone: <PersonOutlineOutlinedIcon /> },
      { chemin: '/professeur/sujets', libelle: 'Mes sujets', icone: <MenuBookOutlinedIcon /> },
      { chemin: '/professeur/commissions', libelle: 'Mes commissions', icone: <EventNoteOutlinedIcon /> },
      { chemin: '/professeur/agenda', libelle: 'Agenda', icone: <CalendarMonthOutlinedIcon /> },
      { chemin: '/professeur/inscriptions', libelle: 'Mes inscriptions', icone: <HowToRegOutlinedIcon /> },
      { chemin: '/professeur/proces-verbaux', libelle: 'Procès-verbaux', icone: <PictureAsPdfOutlinedIcon /> },
    ],
  },
  {
    titre: 'Candidats',
    liens: [
      { chemin: '/professeur/candidats', libelle: 'Mes candidats', icone: <GroupsOutlinedIcon />, aussi: ['/professeur/dossiers-candidats'] },
      { chemin: '/professeur/evaluations', libelle: 'Évaluation des candidats', icone: <AssessmentOutlinedIcon /> },
    ],
  },
];

const chargerAlertes = (signal) => Promise.all([
  chargerToutesLesPages(getEvaluationsProfesseur, signal),
  chargerToutesLesPages(getCommissionsProfesseur, signal),
  chargerToutesLesPages(getCandidatsProfesseur, signal),
]).then(([evaluations, commissions, candidatures]) => {
  const vues = lireVues('professeur');
  if (!vues) marquerVues('professeur', candidatures); // première connexion : point de départ
  return [...alertesCandidatures(candidatures, vues, '/professeur/candidats'), ...alertesProfesseur(evaluations, commissions)];
});

const chargerRecherche = (signal) => Promise.all([
  chargerToutesLesPages(getSujetsProfesseur, signal),
  chargerToutesLesPages(getCandidatsProfesseur, signal),
]).then(([sujets, candidatures]) => contenusRecherche('/professeur', sujets, candidatures));

export default function LayoutProfesseur() {
  return (
    <EspaceLayout
      titre="Espace professeur"
      role="Professeur"
      cheminProfil="/professeur/profil"
      sections={sections}
      chargerAlertes={chargerAlertes}
      chargerRecherche={chargerRecherche}
      lienNotifications={{ chemin: '/professeur/notifications', libelle: 'Convocations envoyées aux candidats' }}
    />
  );
}
