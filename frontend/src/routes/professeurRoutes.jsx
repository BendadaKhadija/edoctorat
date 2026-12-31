import { Navigate, Route } from 'react-router-dom';

import ProtectedRoute from '../auth/ProtectedRoute';
import Candidats from '../pages/professeur/Candidats';
import CandidatsCommission from '../pages/professeur/CandidatsCommission';
import Commissions from '../pages/professeur/Commissions';
import Dashboard from '../pages/professeur/Dashboard';
import DossierCandidat from '../pages/professeur/DossierCandidat';
import Inscriptions from '../pages/professeur/Inscriptions';
import LayoutProfesseur from '../pages/professeur/LayoutProfesseur';
import Notifications from '../pages/professeur/Notifications';
import ProcesVerbaux from '../pages/professeur/ProcesVerbaux';
import MonProfil from '../pages/personnel/MonProfil';
import { PageProfesseur } from '../pages/professeur/PageProfesseur';
import Sujets from '../pages/professeur/Sujets';

const professeurRoutes = (
  <Route element={<ProtectedRoute roles={['professeur']} />}>
    <Route
      path="/professeur"
      element={<LayoutProfesseur />}
    >
      <Route index element={<Navigate to="tableau-de-bord" replace />} />
      <Route path="tableau-de-bord" element={<Dashboard />} />
      <Route path="profil" element={<MonProfil Page={PageProfesseur} />} />
      <Route path="proces-verbaux" element={<ProcesVerbaux />} />
      <Route path="sujets" element={<Sujets />} />
      <Route path="candidats" element={<Candidats />} />
      <Route path="candidats/:candidatId" element={<DossierCandidat />} />
      <Route path="commissions" element={<Commissions />} />
      <Route path="commissions/:commissionId" element={<Commissions />} />
      <Route path="commissions/:commissionId/sujets/:sujetId" element={<CandidatsCommission />} />
      <Route path="commissions/:commissionId/candidats" element={<CandidatsCommission />} />
      <Route path="evaluations" element={<CandidatsCommission />} />
      <Route path="inscriptions" element={<Inscriptions />} />
      <Route path="dossiers-candidats" element={<DossierCandidat />} />
      <Route path="notifications" element={<Notifications />} />
    </Route>
  </Route>
);

export default professeurRoutes;
