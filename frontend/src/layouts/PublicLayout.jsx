import { Link as RouterLink, Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';

import LanguageSwitcher from '../components/LanguageSwitcher';
import logo from '../assets/images/usmba-logo-mini.png';

/** Gabarit des pages publiques : en-tete + pied de page. */
export default function PublicLayout() {
  const { t } = useTranslation();

  const liens = [
    { to: '/home/ced', libelle: t('home.Pole_doctorat', 'POLE D ETUDES DOCTORALES') },
    { to: '/home/laboratoires', libelle: t('home.laboratoire_recherche', 'LABORATOIRE DE RECHERCHE') },
    { to: '/home/formations', libelle: t('home.formation_doctorale', 'FORMATION DOCTORALE') },
  ];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppBar position="sticky" color="inherit" elevation={1}>
        <Toolbar>
          <Box component={RouterLink} to="/" sx={{ display: 'flex', mr: 3 }}>
            <Box component="img" src={logo} alt="USMBA" sx={{ height: 40 }} />
          </Box>

          <Stack direction="row" spacing={1} sx={{ flexGrow: 1, display: { xs: 'none', md: 'flex' } }}>
            {liens.map((lien) => (
              <Button key={lien.to} component={RouterLink} to={lien.to} size="small" color="inherit">
                {lien.libelle}
              </Button>
            ))}
          </Stack>

           <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
            <LanguageSwitcher />
            <Button component={RouterLink} to="/home/connexion" variant="contained" size="small">
              {t('home.connecter', 'SE CONNECTER')}
            </Button>
          </Stack>
        </Toolbar>
      </AppBar>

      <Box component="main" sx={{ flexGrow: 1 }}>
        <Outlet />
      </Box>

      <Box component="footer" sx={{ bgcolor: 'primary.main', color: 'white', mt: 6, py: 4 }}>
        <Container maxWidth="lg">
          <Typography variant="h6" gutterBottom>
            {t('home.description.USMBA', 'Universite Sidi Mohamed Ben Abdellah Fes')}
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.85, maxWidth: 720 }}>
            {t('home.footer.description', '')}
          </Typography>
          <Divider sx={{ my: 2, borderColor: 'rgba(255,255,255,0.25)' }} />
          <Typography variant="caption" sx={{ opacity: 0.8 }}>
            © {new Date().getFullYear()} USMBA — eDoctorat
          </Typography>
        </Container>
      </Box>
    </Box>
  );
}