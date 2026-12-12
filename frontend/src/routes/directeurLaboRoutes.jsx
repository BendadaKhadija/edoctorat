import { Route } from 'react-router-dom';

import ArticleIcon from '@mui/icons-material/ArticleOutlined';
import Typography from '@mui/material/Typography';

import ProtectedRoute from '../auth/ProtectedRoute';
import DashboardLayout from '../layouts/DashboardLayout';

const menuDirecteurLabo = [
  { chemin: '/directeur-labo', libelle: 'Espace laboratoire', icone: <ArticleIcon /> },
];

const directeurLaboRoutes = (
  <Route element={<ProtectedRoute roles={['directeur_labo']} />}>
    <Route
      path="/directeur-labo"
      element={<DashboardLayout titre="Espace directeur de laboratoire" menu={menuDirecteurLabo} />}
    >
      <Route
        index
        element={<Typography>Contenu provisoire : espace directeur de laboratoire.</Typography>}
      />
    </Route>
  </Route>
);

export default directeurLaboRoutes;
