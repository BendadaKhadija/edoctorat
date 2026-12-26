import { useState } from 'react';
import { Link as RouterLink, NavLink, Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import MenuIcon from '@mui/icons-material/MenuOutlined';

import LanguageSwitcher from '../components/LanguageSwitcher';
import Zellige from '../components/zellige/Zellige';
import logo from '../assets/images/usmba-logo-mini.png';

/** Gabarit des pages publiques : en-tete + pied de page. */
export default function PublicLayout() {
  const { t } = useTranslation();
  const [ancre, setAncre] = useState(null);

  const liens = [
    { to: '/home/formations', libelle: t('home.nav.formations', 'Formations') },
    { to: '/home/laboratoires', libelle: t('home.nav.laboratoires', 'Laboratoires') },
    { to: '/home/ced', libelle: t('home.nav.ced', 'CED') },
    { to: '/home/calendrier', libelle: t('home.calendrier.calendrier', 'Calendrier') },
    { to: '/home/conseils', libelle: t('home.conseils.conseils', 'Conseils') },
  ];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppBar position="sticky" color="inherit" elevation={0}>
        <Toolbar sx={{ gap: 2, minHeight: { md: 76 } }}>
          <Stack component={RouterLink} to="/" direction="row"
            sx={{ gap: 1.5, alignItems: 'center', textDecoration: 'none', color: 'primary.main', flexGrow: { xs: 1, md: 0 } }}>
            <Box component="img" src={logo} alt="USMBA" sx={{ height: 50 }} />
            <Typography sx={{ fontWeight: 700, fontSize: 20, display: { xs: 'none', sm: 'block' } }}>eDoctorat</Typography>
          </Stack>

          <Stack component="nav" direction="row" sx={{ flexGrow: 1, justifyContent: 'center', display: { xs: 'none', md: 'flex' } }}>
            {liens.map((lien) => (
              <Button key={lien.to} component={NavLink} to={lien.to} color="inherit"
                sx={{ px: 1.5, '&.active': { color: 'secondary.main' } }}>
                {lien.libelle}
              </Button>
            ))}
          </Stack>

          <LanguageSwitcher />
          <Button component={RouterLink} to="/connexion" variant="contained" sx={{ whiteSpace: 'nowrap' }}>
            {t('home.welcome.connecter', 'Se connecter')}
          </Button>
          <IconButton aria-label="Menu" color="primary" edge="end" sx={{ display: { md: 'none' } }} onClick={(e) => setAncre(e.currentTarget)}>
            <MenuIcon />
          </IconButton>
          <Menu anchorEl={ancre} open={Boolean(ancre)} onClose={() => setAncre(null)}>
            {liens.map((lien) => (
              <MenuItem key={lien.to} component={RouterLink} to={lien.to} onClick={() => setAncre(null)}>{lien.libelle}</MenuItem>
            ))}
          </Menu>
        </Toolbar>
      </AppBar>

      <Box component="main" sx={{ flexGrow: 1, pb: 6 }}>
        <Outlet />
      </Box>

      <Box component="footer" sx={{ bgcolor: 'primary.dark', color: 'white' }}>
        <Box sx={{ height: 72, overflow: 'hidden' }}><Zellige colonnes={40} lignes={2} graine={3} /></Box>
        <Container maxWidth="lg" sx={{ py: 5 }}>
          <Typography variant="h6" gutterBottom>
            {t('home.description.USMBA', 'Université Sidi Mohamed Ben Abdellah Fès')}
          </Typography>
          <Typography variant="body2" sx={{ maxWidth: 720, lineHeight: 1.7 }}>
            {t('home.footer.description', '')}
          </Typography>
          <Typography variant="body2" sx={{ mt: 3 }}>© {new Date().getFullYear()} USMBA, eDoctorat</Typography>
        </Container>
      </Box>
    </Box>
  );
}
