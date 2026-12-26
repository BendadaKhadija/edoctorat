import { Link as RouterLink, useLocation, useSearchParams } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import SchoolIcon from '@mui/icons-material/School';
import BadgeIcon from '@mui/icons-material/Badge';

import EcranConnexion from './EcranConnexion';
import { API_URL } from '../../api/axios';

/**
 * /connexion : choix du profil.
 * Candidat   -> mot de passe + JWT.
 * Personnel  -> OAuth2 (Google) : le backend envoie vers Google puis revient sur /oauth2/callback.
 * En cas de refus, le backend revient ici avec ?erreur=...
 */
export default function Connexion() {
  // Page demandee avant la redirection (posee par ProtectedRoute), transmise a la page de login.
  const { state } = useLocation();
  const [params] = useSearchParams();
  const erreur = params.get('erreur');

  return (
    <EcranConnexion titre="Connexion" texte="Choisissez votre profil pour ouvrir votre espace.">
      {erreur && <Alert severity="error" sx={{ mb: 2 }}>{erreur}</Alert>}
      <Stack spacing={2}>
        <Button component={RouterLink} to="/candidat/login" state={state} variant="contained" size="large"
          startIcon={<SchoolIcon />} sx={{ py: 1.75 }}>
          Je suis candidat
        </Button>
        <Button variant="outlined" size="large" startIcon={<BadgeIcon />} sx={{ py: 1.75 }}
          href={`${API_URL}/oauth2/authorization/google`}>
          Personnel de l'université (Google)
        </Button>
      </Stack>
    </EcranConnexion>
  );
}
