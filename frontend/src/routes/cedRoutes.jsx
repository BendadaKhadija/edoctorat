import { Route } from 'react-router-dom';

import ArticleIcon from '@mui/icons-material/ArticleOutlined';
import PeopleIcon from '@mui/icons-material/PeopleOutlined';
import FactCheckIcon from '@mui/icons-material/FactCheckOutlined';
import HowToRegIcon from '@mui/icons-material/HowToRegOutlined';

import ProtectedRoute from '../auth/ProtectedRoute';
import DashboardLayout from '../layouts/DashboardLayout';
import Sujets from '../pages/ced/Sujets';
import Candidats from '../pages/ced/Candidats';
import Resultats from '../pages/ced/Resultats';
import Inscrits from '../pages/ced/Inscrits';

const menuCed = [
  { chemin: '/ced/sujets', libelle: 'Sujets', icone: <ArticleIcon /> },
  { chemin: '/ced/candidats', libelle: 'Candidatures', icone: <PeopleIcon /> },
  { chemin: '/ced/resultats', libelle: 'Resultats', icone: <FactCheckIcon /> },
  { chemin: '/ced/inscrits', libelle: 'Inscrits', icone: <HowToRegIcon /> },
];

const cedRoutes = (
  // Seul le role directeur_ced entre dans cet espace (sinon /connexion ou « Acces refuse »)
  <Route element={<ProtectedRoute roles={['directeur_ced']} />}>
    <Route path="/ced" element={<DashboardLayout titre="Directeur de CED" menu={menuCed} />}>
      <Route index element={<Sujets />} />
      <Route path="sujets" element={<Sujets />} />
      <Route path="candidats" element={<Candidats />} />
      <Route path="resultats" element={<Resultats />} />
      <Route path="inscrits" element={<Inscrits />} />
    </Route>
  </Route>
);

export default cedRoutes;
