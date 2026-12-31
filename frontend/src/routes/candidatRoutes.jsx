import { Route } from 'react-router-dom';

import ProtectedRoute from '../auth/ProtectedRoute';

import DashboardIcon from '@mui/icons-material/DashboardOutlined';
import PersonIcon from '@mui/icons-material/PersonOutlined';
import SchoolIcon from '@mui/icons-material/School';
import SearchIcon from '@mui/icons-material/Search';
import BookmarkIcon from '@mui/icons-material/BookmarkBorder';
import NotificationsIcon from '@mui/icons-material/NotificationsNone';
import BadgeIcon from '@mui/icons-material/Badge';

import DashboardLayout from '../layouts/DashboardLayout';
import TableauDeBord from '../pages/candidat/TableauDeBord';
import Infos from '../pages/candidat/Infos';
import Parcours from '../pages/candidat/Parcours';
import Postuler from '../pages/candidat/Postuler';
import SujetsChoisis from '../pages/candidat/SujetsChoisis';
import Notifications from '../pages/candidat/Notifications';
import Profil from '../pages/candidat/Profil';

// cle = cle de traduction ; libelle = texte affiche si la cle n existe pas
const menuCandidat = [
  { chemin: '/candidat/tableau-de-bord', cle: 'candidat.tableau.titre',             libelle: 'Tableau de bord', icone: <DashboardIcon /> },
  { chemin: '/candidat/infos',          cle: 'candidat.informations_personnels', libelle: 'Mes informations', icone: <PersonIcon /> },
  { chemin: '/candidat/parcours',       cle: 'candidat.parcours.parcours',       libelle: 'Mon parcours',     icone: <SchoolIcon /> },
  { chemin: '/candidat/postuler',       cle: 'candidat.postuler',                libelle: 'Postuler',         icone: <SearchIcon /> },
  { chemin: '/candidat/sujets-choisis', cle: 'candidat.sujets_choisis',          libelle: 'Sujets choisis',   icone: <BookmarkIcon /> },
  { chemin: '/candidat/notifications',  cle: 'candidat.notifications',           libelle: 'Notifications',    icone: <NotificationsIcon /> },
  { chemin: '/candidat/profil',         cle: 'candidat.profil',                  libelle: 'Mon profil',       icone: <BadgeIcon /> },
];

const candidatRoutes = (
  // Comme les autres espaces : il faut etre connecte, et avoir le role candidat.
  <Route element={<ProtectedRoute roles={['candidat']} />}>
    <Route
      path="/candidat"
      element={<DashboardLayout titreCle="candidat.espace" titre="Espace candidat" menu={menuCandidat} />}
    >
      <Route index element={<TableauDeBord />} />
      <Route path="tableau-de-bord" element={<TableauDeBord />} />
      <Route path="infos" element={<Infos />} />
      <Route path="parcours" element={<Parcours />} />
      <Route path="postuler" element={<Postuler />} />
      <Route path="sujets-choisis" element={<SujetsChoisis />} />
      <Route path="notifications" element={<Notifications />} />
      <Route path="profil" element={<Profil />} />
    </Route>
  </Route>
);

export default candidatRoutes;