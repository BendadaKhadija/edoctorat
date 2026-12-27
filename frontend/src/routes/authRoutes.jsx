import { Route } from 'react-router-dom';

import Connexion from '../pages/auth/Connexion';
import Inscription from '../pages/auth/Inscription';
import LoginCandidat from '../pages/auth/LoginCandidat';
import OAuth2Callback from '../pages/auth/OAuth2Callback';
import PreInscription from '../pages/auth/PreInscription';

// Routes de connexion (Personne 2). Plus tard : mot de passe oublie.
const authRoutes = (
  <>
    <Route path="/connexion" element={<Connexion />} />
    <Route path="/candidat/login" element={<LoginCandidat />} />
    <Route path="/candidat/pre-register" element={<PreInscription />} />
    <Route path="/candidat/register" element={<Inscription />} />
    <Route path="/oauth2/callback" element={<OAuth2Callback />} />
  </>
);

export default authRoutes;
