import { Route } from 'react-router-dom';

import HowToRegIcon from '@mui/icons-material/HowToRegOutlined';

import DashboardLayout from '../layouts/DashboardLayout';
import Inscrits from '../pages/coordonnateur/Inscrits';

const menuCoordonnateur = [
  { chemin: '/coordonnateur/inscrits', libelle: 'Candidats inscrits', icone: <HowToRegIcon /> },
];

const coordonnateurRoutes = (
  <Route
    path="/coordonnateur"
    element={<DashboardLayout titre="Coordonnateur de formation" menu={menuCoordonnateur} />}
  >
    <Route index element={<Inscrits />} />
    <Route path="inscrits" element={<Inscrits />} />
  </Route>
);

export default coordonnateurRoutes;
