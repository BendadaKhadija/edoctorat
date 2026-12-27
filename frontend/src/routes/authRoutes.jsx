import { Route } from 'react-router-dom';

import Connexion from '../pages/auth/Connexion';
import Inscription from '../pages/auth/Inscription';
import LoginCandidat from '../pages/auth/LoginCandidat';
import MotDePasseOublie from '../pages/auth/MotDePasseOublie';
import NouveauMotDePasse from '../pages/auth/NouveauMotDePasse';
import OAuth2Callback from '../pages/auth/OAuth2Callback';
import PreInscription from '../pages/auth/PreInscription';

// Connexion, inscription et mot de passe oublie (Personne 2).
const authRoutes = (
  <>
    <Route path="/connexion" element={<Connexion />} />
    <Route path="/candidat/login" element={<LoginCandidat />} />
    <Route path="/candidat/pre-register" element={<PreInscription />} />
    <Route path="/candidat/register" element={<Inscription />} />
    <Route path="/candidat/recover_password" element={<MotDePasseOublie />} />
    <Route path="/candidat/perform-reset" element={<NouveauMotDePasse />} />
    <Route path="/oauth2/callback" element={<OAuth2Callback />} />
  </>
);

export default authRoutes;
