import { Navigate, Route } from 'react-router-dom';

import PublicLayout from '../layouts/PublicLayout';
import Accueil from '../pages/public/Accueil';
import Calendrier from '../pages/public/Calendrier';
import Ced from '../pages/public/Ced';
import Conseils from '../pages/public/Conseils';
import Formations from '../pages/public/Formations';
import Laboratoires from '../pages/public/Laboratoires';

// Pages publiques (Personne 2), avec le PublicLayout de Meryem.
const publicRoutes = (
  <Route path="/home" element={<PublicLayout />}>
    <Route index element={<Accueil />} />
    <Route path="ced" element={<Ced />} />
    <Route path="formations" element={<Formations />} />
    <Route path="laboratoires" element={<Laboratoires />} />
    <Route path="calendrier" element={<Calendrier />} />
    <Route path="conseils" element={<Conseils />} />
    {/* le bouton « Se connecter » du PublicLayout */}
    <Route path="connexion" element={<Navigate to="/connexion" replace />} />
  </Route>
);

export default publicRoutes;
