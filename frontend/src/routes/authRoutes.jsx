import { Route } from 'react-router-dom';

import Connexion from '../pages/auth/Connexion';
import LoginCandidat from '../pages/auth/LoginCandidat';
import OAuth2Callback from '../pages/auth/OAuth2Callback';

// Routes de connexion (Personne 2). Plus tard : pre-register, register, mot de passe oublie.
const authRoutes = (
  <>
    <Route path="/connexion" element={<Connexion />} />
    <Route path="/candidat/login" element={<LoginCandidat />} />
    <Route path="/oauth2/callback" element={<OAuth2Callback />} />
  </>
);

export default authRoutes;
