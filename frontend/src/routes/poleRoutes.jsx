import { Route } from 'react-router-dom';

import ArticleIcon from '@mui/icons-material/ArticleOutlined';
import GroupsIcon from '@mui/icons-material/GroupsOutlined';
import PeopleIcon from '@mui/icons-material/PeopleOutlined';
import FactCheckIcon from '@mui/icons-material/FactCheckOutlined';
import HowToRegIcon from '@mui/icons-material/HowToRegOutlined';
import EventIcon from '@mui/icons-material/EventOutlined';
import GavelIcon from '@mui/icons-material/GavelOutlined';

import ProtectedRoute from '../auth/ProtectedRoute';
import DashboardLayout from '../layouts/DashboardLayout';
import Sujets from '../pages/pole/Sujets';
import Commissions from '../pages/pole/Commissions';
import Candidats from '../pages/pole/Candidats';
import Resultats from '../pages/pole/Resultats';
import Inscriptions from '../pages/pole/Inscriptions';
import Calendrier from '../pages/pole/Calendrier';
import DecisionsConseil from '../pages/pole/DecisionsConseil';

const menuPole = [
  { chemin: '/pole/sujets', libelle: 'Sujets', icone: <ArticleIcon /> },
  { chemin: '/pole/commissions', libelle: 'Commissions', icone: <GroupsIcon /> },
  { chemin: '/pole/candidats', libelle: 'Candidatures', icone: <PeopleIcon /> },
  { chemin: '/pole/resultats', libelle: 'Resultats', icone: <FactCheckIcon /> },
  { chemin: '/pole/decisions-conseil', libelle: 'Decisions du conseil', icone: <GavelIcon /> },
  { chemin: '/pole/inscriptions', libelle: 'Inscriptions', icone: <HowToRegIcon /> },
  { chemin: '/pole/calendrier', libelle: 'Calendrier', icone: <EventIcon /> },
];

const poleRoutes = (
  // Seul le role directeur_pole entre dans cet espace (sinon /connexion ou « Acces refuse »)
  <Route element={<ProtectedRoute roles={['directeur_pole']} />}>
    <Route path="/pole" element={<DashboardLayout titre="Directeur de pole" menu={menuPole} />}>
      <Route index element={<Sujets />} />
      <Route path="sujets" element={<Sujets />} />
      <Route path="commissions" element={<Commissions />} />
      <Route path="candidats" element={<Candidats />} />
      <Route path="resultats" element={<Resultats />} />
      <Route path="decisions-conseil" element={<DecisionsConseil />} />
      <Route path="inscriptions" element={<Inscriptions />} />
      <Route path="calendrier" element={<Calendrier />} />
    </Route>
  </Route>
);

export default poleRoutes;
