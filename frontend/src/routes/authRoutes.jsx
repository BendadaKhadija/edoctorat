import { Route } from 'react-router-dom';

import Connexion from '../pages/auth/Connexion';
import GoogleOAuthCallback from '../pages/auth/GoogleOAuthCallback';
import LoginCandidat from '../pages/auth/LoginCandidat';

const authRoutes = (
  <>
    <Route path="/connexion" element={<Connexion />} />
    <Route path="/candidat/login" element={<LoginCandidat />} />
    <Route path="/oauth2/callback" element={<GoogleOAuthCallback />} />
  </>
);

export default authRoutes;
