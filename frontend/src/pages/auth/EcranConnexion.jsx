import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import Zellige from '../../components/zellige/Zellige';
import logo from '../../assets/images/usmba-logo.png';

/** Gabarit des pages de connexion : la mosaique d'un cote, le formulaire de l'autre. */
export default function EcranConnexion({ titre, texte, large = false, children }) {
  const { t } = useTranslation();
  return (
    <Box sx={{ minHeight: '100%', display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gridTemplateRows: { xs: '150px 1fr', md: '1fr' }, bgcolor: 'white' }}>
      <Box sx={{ bgcolor: 'primary.main', overflow: 'hidden', position: 'relative' }}>
        <Box sx={{ position: 'absolute', inset: 0 }}><Zellige colonnes={6} lignes={7} graine={11} anime /></Box>
      </Box>
      <Box sx={{ display: 'grid', placeItems: { xs: 'start center', md: 'center' }, p: { xs: 3, sm: 6 } }}>
        <Box sx={{ width: '100%', maxWidth: large ? 640 : 420 }}>
          <Box component={RouterLink} to="/home" sx={{ display: 'inline-block' }}>
            <Box component="img" src={logo} alt={t('login.retour_accueil')} sx={{ width: 260, maxWidth: '100%', display: 'block', mb: 5 }} />
          </Box>
          <Typography variant="h4" component="h1">{titre}</Typography>
          <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>{texte}</Typography>
          {children}
        </Box>
      </Box>
    </Box>
  );
}
