import { Route } from 'react-router-dom';

import PersonIcon from '@mui/icons-material/PersonOutlined';
import Typography from '@mui/material/Typography';

import ProtectedRoute from '../auth/ProtectedRoute';
import DashboardLayout from '../layouts/DashboardLayout';

const menuProfesseur = [
  { chemin: '/professeur', libelle: 'Espace professeur', icone: <PersonIcon /> },
];

const professeurRoutes = (
  <Route element={<ProtectedRoute roles={['professeur']} />}>
    <Route
      path="/professeur"
      element={<DashboardLayout titre="Espace professeur" menu={menuProfesseur} />}
    >
      <Route
        index
        element={<Typography>Contenu provisoire : espace professeur.</Typography>}
      />
    </Route>
  </Route>
);

export default professeurRoutes;
