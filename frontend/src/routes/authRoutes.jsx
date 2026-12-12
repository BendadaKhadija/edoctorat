import { Route } from 'react-router-dom';

import Connexion from '../pages/auth/Connexion';
import LoginCandidat from '../pages/auth/LoginCandidat';

// Routes de connexion (Personne 2). Plus tard : pre-register, register, mot de passe oublie, oauth2/callback.
const authRoutes = (
  <>
    <Route path="/connexion" element={<Connexion />} />
    <Route path="/candidat/login" element={<LoginCandidat />} />
  </>
);

export default authRoutes;
