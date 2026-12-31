import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import EventNoteOutlinedIcon from '@mui/icons-material/EventNoteOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import HowToRegOutlinedIcon from '@mui/icons-material/HowToRegOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';

import { getCommissionsProfesseur, getEvaluationsProfesseur } from '../../api/professeurApi';
import { alertesProfesseur } from '../personnel/alertes';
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
]).then(([evaluations, commissions]) => alertesProfesseur(evaluations, commissions));

export default function LayoutProfesseur() {
  return (
    <EspaceLayout
      titre="Espace professeur"
      role="Professeur"
      cheminProfil="/professeur/profil"
      sections={sections}
      chargerAlertes={chargerAlertes}
      lienNotifications={{ chemin: '/professeur/notifications', libelle: 'Convocations envoyées aux candidats' }}
    />
  );
}
