import { Navigate, Route } from 'react-router-dom';

import ProtectedRoute from '../auth/ProtectedRoute';
import CommissionsDirecteur from '../pages/labo/CommissionsDirecteur';
import LayoutDirecteurLabo from '../pages/labo/LayoutDirecteurLabo';
import SujetsLabo from '../pages/labo/SujetsLabo';
import CandidatsLabo from '../pages/labo/CandidatsLabo';
import FonctionnalitesLabo from '../pages/labo/FonctionnalitesLabo';
import ResultatsLabo from '../pages/labo/ResultatsLabo';
import InscritsLabo from '../pages/labo/InscritsLabo';

const directeurLaboRoutes = (
  <Route element={<ProtectedRoute roles={['directeur_labo']} />}>
    <Route
      path="/directeur-labo"
      element={<LayoutDirecteurLabo />}
    >
      <Route index element={<Navigate to="commissions" replace />} />
      <Route path="commissions" element={<CommissionsDirecteur />} />
      <Route path="sujets" element={<SujetsLabo />} />
      <Route path="candidats" element={<CandidatsLabo />} />
      <Route path="resultats" element={<ResultatsLabo />} />
      <Route path="inscrits" element={<InscritsLabo />} />
      <Route path="pv" element={<FonctionnalitesLabo titre="PV global" fonctionnalites={['Génération du PV global', 'Informations du laboratoire, sujets, candidats, résultats et signatures']} />} />
    </Route>
  </Route>
);

export default directeurLaboRoutes;
