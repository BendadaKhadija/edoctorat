import { Link as RouterLink, useLocation } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import SchoolIcon from '@mui/icons-material/School';
import BadgeIcon from '@mui/icons-material/Badge';

import logo from '../../assets/images/usmba-logo.png';

/**
 * /connexion : choix du profil.
 * Candidat   -> mot de passe + JWT.
 * Personnel  -> OAuth2 (Google), branche dans l'etape suivante.
 */
export default function Connexion() {
  // Page demandee avant la redirection (posee par ProtectedRoute), transmise a la page de login.
  const { state } = useLocation();

  return (
    <Box sx={{ minHeight: '100%', display: 'grid', placeItems: 'center', bgcolor: 'background.default', p: 2 }}>
      <Paper sx={{ p: 4, width: '100%', maxWidth: 480 }}>
        <Box component="img" src={logo} alt="USMBA" sx={{ height: 64, display: 'block', mx: 'auto', mb: 2 }} />
        <Typography variant="h5" align="center" gutterBottom>Connexion a eDoctorat</Typography>
        <Typography color="text.secondary" align="center" sx={{ mb: 3 }}>
          Choisissez votre profil.
        </Typography>

        <Stack spacing={2}>
          <Button component={RouterLink} to="/candidat/login" state={state} variant="contained" size="large" startIcon={<SchoolIcon />}>
            Je suis candidat
          </Button>
          <Button variant="outlined" size="large" startIcon={<BadgeIcon />} disabled>
            Personnel de l'universite (Google, bientot)
          </Button>
        </Stack>
      </Paper>
    </Box>
  );
}
