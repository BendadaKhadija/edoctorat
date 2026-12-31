import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import EventNoteOutlinedIcon from '@mui/icons-material/EventNoteOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import HowToRegOutlinedIcon from '@mui/icons-material/HowToRegOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';

import { getCandidatsLabo, getCommissions, getResultatsLabo, getSujetsLabo } from '../../api/laboApi';
import { alertesCandidatures, alertesLabo } from '../personnel/alertes';
import { lireVues, marquerVues } from '../personnel/candidaturesVues';
import { contenusRecherche } from '../personnel/contenusRecherche';
import EspaceLayout from '../personnel/EspaceLayout';
import { chargerToutesLesPages } from '../professeur/pagination';

const sections = [
  {
    liens: [
      { chemin: '/directeur-labo/tableau-de-bord', libelle: 'Tableau de bord', icone: <DashboardOutlinedIcon /> },
      { chemin: '/directeur-labo/profil', libelle: 'Mon profil', icone: <PersonOutlineOutlinedIcon /> },
    ],
  },
  {
    titre: 'Laboratoire',
    liens: [
      { chemin: '/directeur-labo/commissions', libelle: 'Commissions', icone: <EventNoteOutlinedIcon /> },
      { chemin: '/directeur-labo/agenda', libelle: 'Agenda', icone: <CalendarMonthOutlinedIcon /> },
      { chemin: '/directeur-labo/professeurs', libelle: 'Professeurs', icone: <SchoolOutlinedIcon /> },
      { chemin: '/directeur-labo/sujets', libelle: 'Sujets du laboratoire', icone: <MenuBookOutlinedIcon /> },
      { chemin: '/directeur-labo/candidats', libelle: 'Candidats du laboratoire', icone: <GroupsOutlinedIcon /> },
      { chemin: '/directeur-labo/resultats', libelle: 'Résultats', icone: <AssessmentOutlinedIcon /> },
      { chemin: '/directeur-labo/inscrits', libelle: 'Candidats inscrits', icone: <HowToRegOutlinedIcon /> },
      { chemin: '/directeur-labo/pv', libelle: 'PV global', icone: <PictureAsPdfOutlinedIcon /> },
    ],
  },
];

const chargerAlertes = (signal) => Promise.all([
  chargerToutesLesPages(getResultatsLabo, signal),
  chargerToutesLesPages(getCommissions, signal),
  chargerToutesLesPages(getCandidatsLabo, signal),
]).then(([resultats, commissions, candidatures]) => {
  const vues = lireVues('labo');
  if (!vues) marquerVues('labo', candidatures); // première connexion : point de départ
  return [...alertesCandidatures(candidatures, vues, '/directeur-labo/candidats'), ...alertesLabo(resultats, commissions)];
});

const chargerRecherche = (signal) => Promise.all([
  chargerToutesLesPages(getSujetsLabo, signal),
  chargerToutesLesPages(getCandidatsLabo, signal),
]).then(([sujets, candidatures]) => contenusRecherche('/directeur-labo', sujets, candidatures));

export default function LayoutDirecteurLabo() {
  return (
    <EspaceLayout
      titre="Espace directeur de laboratoire"
      role="Directeur de laboratoire"
      cheminProfil="/directeur-labo/profil"
      sections={sections}
      chargerAlertes={chargerAlertes}
      chargerRecherche={chargerRecherche}
    />
  );
}
