import { Navigate, Route } from 'react-router-dom';
import DashboardIcon from '@mui/icons-material/DashboardOutlined';
import FolderIcon from '@mui/icons-material/FolderOpenOutlined';
import RegistreIcon from '@mui/icons-material/MenuBookOutlined';

import ProtectedRoute from '../auth/ProtectedRoute';
import DashboardLayout from '../layouts/DashboardLayout';
import Dossier from '../pages/scolarite/Dossier';
import Dossiers from '../pages/scolarite/Dossiers';
import Registre from '../pages/scolarite/Registre';
import TableauDeBord from '../pages/scolarite/TableauDeBord';

const menuScolarite = [
  { chemin: '/scolarite/tableau-de-bord', cle: 'scolarite.menu.tableau', icone: <DashboardIcon /> },
  { chemin: '/scolarite/dossiers', cle: 'scolarite.menu.dossiers', icone: <FolderIcon /> },
  { chemin: '/scolarite/registre', cle: 'scolarite.menu.registre', icone: <RegistreIcon /> },
];

// Espace scolarite (Personne 2)
const scolariteRoutes = (
  <Route element={<ProtectedRoute roles={['directeur_scolarite']} />}>
    <Route path="/scolarite" element={<DashboardLayout titreCle="scolarite.espace" menu={menuScolarite} />}>
      <Route index element={<Navigate to="/scolarite/tableau-de-bord" replace />} />
      <Route path="tableau-de-bord" element={<TableauDeBord />} />
      <Route path="registre" element={<Registre />} />
      <Route path="dossiers" element={<Dossiers />} />
      <Route path="dossiers/:id" element={<Dossier />} />
    </Route>
  </Route>
);

export default scolariteRoutes;
