import { Link as RouterLink, useLocation, useSearchParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import SchoolIcon from '@mui/icons-material/School';
import BadgeIcon from '@mui/icons-material/Badge';

import logo from '../../assets/images/usmba-logo.png';
import api, { API_URL } from '../../api/axios';

/**
 * /connexion : choix du profil.
 * Candidat   -> mot de passe + JWT.
 * Personnel  -> OAuth2 Google, si la configuration serveur est active.
 */
export default function Connexion() {
  // Page demandee avant la redirection (posee par ProtectedRoute), transmise a la page de login.
  const { state } = useLocation();
  const [searchParams] = useSearchParams();
  const [googleDisponible, setGoogleDisponible] = useState(false);
  const [verificationTerminee, setVerificationTerminee] = useState(false);

  useEffect(() => {
    let active = true;
    api.get('/auth/oauth2/google/status/')
      .then(({ data }) => {
        if (active) setGoogleDisponible(data.enabled === true);
      })
      .catch(() => {
        if (active) setGoogleDisponible(false);
      })
      .finally(() => {
        if (active) setVerificationTerminee(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const erreurOAuth = searchParams.get('oauthError');
  const messageOAuth = erreurOAuth === 'account_not_authorized'
    ? "Ce compte Google n'est pas associé à un compte Professeur universitaire autorisé."
    : erreurOAuth
      ? 'La connexion Google a échoué. Réessayez ou contactez le support.'
      : '';

  return (
    <Box sx={{ minHeight: '100%', display: 'grid', placeItems: 'center', bgcolor: 'background.default', p: 2 }}>
      <Paper sx={{ p: 4, width: '100%', maxWidth: 480 }}>
        <Box component="img" src={logo} alt="USMBA" sx={{ height: 64, display: 'block', mx: 'auto', mb: 2 }} />
        <Typography variant="h5" align="center" gutterBottom>Connexion a eDoctorat</Typography>
        <Typography color="text.secondary" align="center" sx={{ mb: 3 }}>
          Choisissez votre profil.
        </Typography>

        <Stack spacing={2}>
          {messageOAuth && <Alert severity="error">{messageOAuth}</Alert>}
          <Button component={RouterLink} to="/candidat/login" state={state} variant="contained" size="large" startIcon={<SchoolIcon />}>
            Je suis candidat
          </Button>
          <Button
            variant="outlined"
            size="large"
            startIcon={<BadgeIcon />}
            disabled={!verificationTerminee || !googleDisponible}
            component="a"
            href={googleDisponible
              ? new URL('/oauth2/authorization/google', API_URL).toString()
              : undefined}
          >
            {googleDisponible
              ? "Personnel de l'université (Google)"
              : 'Personnel de l’université (Google indisponible)'}
          </Button>
          {!verificationTerminee && (
            <Typography color="text.secondary" align="center" variant="body2">
              Vérification de la disponibilité de la connexion du personnel…
            </Typography>
          )}
          {verificationTerminee && !googleDisponible && !messageOAuth && (
            <Typography color="text.secondary" align="center" variant="body2">
              La configuration institutionnelle Google n’est pas disponible.
            </Typography>
          )}
        </Stack>
      </Paper>
    </Box>
  );
}
