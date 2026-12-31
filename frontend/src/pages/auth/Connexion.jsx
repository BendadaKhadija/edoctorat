import { Link as RouterLink, useLocation, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Alert from '@mui/material/Alert';

import { Icone, Rond } from '../../components/hublots/Icone';
import EcranConnexion from './EcranConnexion';
import { API_URL } from '../../api/axios';

/**
 * /connexion : choix du profil.
 * Candidat   -> mot de passe + JWT.
 * Personnel  -> OAuth2 (Google) : le backend envoie vers Google puis revient sur /oauth2/callback.
 * En cas de refus, le backend revient ici avec ?erreur=...
 */
export default function Connexion() {
  const { t } = useTranslation();
  // Page demandee avant la redirection (posee par ProtectedRoute), transmise a la page de login.
  const { state } = useLocation();
  const [params] = useSearchParams();
  const erreur = params.get('erreur');

  return (
    <EcranConnexion titre={t('login.titre')} texte={t('login.texte')}>
      {erreur && <Alert severity="error" sx={{ mb: 2 }}>{erreur}</Alert>}
      <div className="hb-mur" style={{ '--k': 1 }}>
        <RouterLink to="/candidat/login" state={state} className="hb-panneau hb-ligne">
          <Rond nom="toque" />{t('login.candidat')}<Icone nom="fleche" />
        </RouterLink>
        <a href={`${API_URL}/oauth2/authorization/google`} className="hb-panneau hb-ligne">
          <Rond nom="badge" />{t('login.personnel')}<Icone nom="fleche" />
        </a>
      </div>
    </EcranConnexion>
  );
}
