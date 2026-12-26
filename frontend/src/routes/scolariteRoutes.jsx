import { Navigate, Route } from 'react-router-dom';
import FolderIcon from '@mui/icons-material/FolderOpenOutlined';

import ProtectedRoute from '../auth/ProtectedRoute';
import DashboardLayout from '../layouts/DashboardLayout';
import Dossier from '../pages/scolarite/Dossier';
import Dossiers from '../pages/scolarite/Dossiers';

const menuScolarite = [
  { chemin: '/scolarite/dossiers', libelle: "Dossiers d'inscription", icone: <FolderIcon /> },
];

// Espace scolarite (Personne 2)
const scolariteRoutes = (
  <Route element={<ProtectedRoute roles={['directeur_scolarite']} />}>
    <Route path="/scolarite" element={<DashboardLayout titre="Espace scolarité" menu={menuScolarite} />}>
      <Route index element={<Navigate to="/scolarite/dossiers" replace />} />
      <Route path="dossiers" element={<Dossiers />} />
      <Route path="dossiers/:id" element={<Dossier />} />
    </Route>
  </Route>
);

export default scolariteRoutes;
