import { Route } from 'react-router-dom';

import HowToRegIcon from '@mui/icons-material/HowToRegOutlined';

import ProtectedRoute from '../auth/ProtectedRoute';
import DashboardLayout from '../layouts/DashboardLayout';
import Inscrits from '../pages/coordonnateur/Inscrits';

const menuCoordonnateur = [
  { chemin: '/coordonnateur/inscrits', libelle: 'Candidats inscrits', icone: <HowToRegIcon /> },
];

const coordonnateurRoutes = (
  // Seul le role coordonnateur_formation entre dans cet espace (sinon /connexion ou « Acces refuse »)
  <Route element={<ProtectedRoute roles={['coordonnateur_formation']} />}>
    <Route
      path="/coordonnateur"
      element={<DashboardLayout titre="Coordonnateur de formation" menu={menuCoordonnateur} />}
    >
      <Route index element={<Inscrits />} />
      <Route path="inscrits" element={<Inscrits />} />
    </Route>
  </Route>
);

export default coordonnateurRoutes;
