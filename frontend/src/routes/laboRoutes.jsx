import { Route } from 'react-router-dom';

import GroupsIcon from '@mui/icons-material/GroupsOutlined';

import DashboardLayout from '../layouts/DashboardLayout';
import Commissions from '../pages/labo/Commissions';

/**
 * Espace du directeur de laboratoire.
 * Personne 4 (Hasnae) : complete ce fichier avec tes pages (candidats, sujets, resultats, inscrits...).
 * La page Commissions est faite par Personne 1.
 */
const menuLabo = [
  { chemin: '/labo/commissions', libelle: 'Commissions', icone: <GroupsIcon /> },
];

const laboRoutes = (
  <Route path="/labo" element={<DashboardLayout titre="Directeur de laboratoire" menu={menuLabo} />}>
    <Route index element={<Commissions />} />
    <Route path="commissions" element={<Commissions />} />
  </Route>
);

export default laboRoutes;
