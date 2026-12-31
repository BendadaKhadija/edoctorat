import { Navigate, Route } from 'react-router-dom';

import { getCandidatsLabo, getCommissions, getInscritsLabo, getSujetsLabo } from '../api/laboApi';
import ProtectedRoute from '../auth/ProtectedRoute';
import ProfesseursLabo from '../pages/labo/ProfesseursLabo';
import Agenda from '../pages/personnel/Agenda';
import DetailSujet from '../pages/personnel/DetailSujet';
import CommissionsDirecteur from '../pages/labo/CommissionsDirecteur';
import LayoutDirecteurLabo from '../pages/labo/LayoutDirecteurLabo';
import SujetsLabo from '../pages/labo/SujetsLabo';
import CandidatsLabo from '../pages/labo/CandidatsLabo';
import PvGlobal from '../pages/labo/PvGlobal';
import ResultatsLabo from '../pages/labo/ResultatsLabo';
import InscritsLabo from '../pages/labo/InscritsLabo';
import PageLabo from '../pages/labo/PageLabo';
import TableauDeBordLabo from '../pages/labo/TableauDeBordLabo';
import MonProfil from '../pages/personnel/MonProfil';
import DossierCandidat from '../pages/professeur/DossierCandidat';

const API = { sujets: getSujetsLabo, candidats: getCandidatsLabo, commissions: getCommissions, inscriptions: getInscritsLabo };

const directeurLaboRoutes = (
  <Route element={<ProtectedRoute roles={['directeur_labo']} />}>
    <Route
      path="/directeur-labo"
      element={<LayoutDirecteurLabo />}
    >
      <Route index element={<Navigate to="tableau-de-bord" replace />} />
      <Route path="tableau-de-bord" element={<TableauDeBordLabo />} />
      <Route path="profil" element={<MonProfil Page={PageLabo} />} />
      <Route path="commissions" element={<CommissionsDirecteur />} />
      <Route path="agenda" element={<Agenda Page={PageLabo} charger={getCommissions} lien={() => '/directeur-labo/commissions'} />} />
      <Route path="professeurs" element={<ProfesseursLabo />} />
      <Route path="sujets/:sujetId" element={<DetailSujet Page={PageLabo} api={API} base="/directeur-labo" />} />
      <Route path="sujets" element={<SujetsLabo />} />
      <Route path="candidats" element={<CandidatsLabo />} />
      <Route
        path="candidats/:candidatId"
        element={<DossierCandidat Page={PageLabo} retour="/directeur-labo/candidats" />}
      />
      <Route path="resultats" element={<ResultatsLabo />} />
      <Route path="inscrits" element={<InscritsLabo />} />
      <Route path="pv" element={<PvGlobal />} />
    </Route>
  </Route>
);

export default directeurLaboRoutes;
