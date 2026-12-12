import { Link as RouterLink, useLocation, useSearchParams } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import SchoolIcon from '@mui/icons-material/School';
import BadgeIcon from '@mui/icons-material/Badge';

import logo from '../../assets/images/usmba-logo.png';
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
    <Box sx={{ minHeight: '100%', display: 'grid', placeItems: 'center', bgcolor: 'background.default', p: 2 }}>
      <Paper sx={{ p: 4, width: '100%', maxWidth: 480 }}>
        <Box component="img" src={logo} alt="USMBA" sx={{ height: 64, display: 'block', mx: 'auto', mb: 2 }} />
        <Typography variant="h5" align="center" gutterBottom>Connexion a eDoctorat</Typography>
        <Typography color="text.secondary" align="center" sx={{ mb: 3 }}>
          Choisissez votre profil.
        </Typography>
        {erreur && <Alert severity="error" sx={{ mb: 2 }}>{erreur}</Alert>}

        <Stack spacing={2}>
          <Button component={RouterLink} to="/candidat/login" state={state} variant="contained" size="large" startIcon={<SchoolIcon />}>
            Je suis candidat
          </Button>
          <Button variant="outlined" size="large" startIcon={<BadgeIcon />}
            href={`${API_URL}/oauth2/authorization/google`}>
            Personnel de l'universite (compte Google)
          </Button>
        </Stack>
      </Paper>
    </Box>
  );
}
