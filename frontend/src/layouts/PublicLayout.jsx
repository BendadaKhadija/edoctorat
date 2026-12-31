import { useEffect, useState } from 'react';
import { Link as RouterLink, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import MenuIcon from '@mui/icons-material/MenuOutlined';

import LanguageSwitcher from '../components/LanguageSwitcher';
import Bouton from '../components/hublots/Bouton';
import LienHublot from '../components/hublots/LienHublot';
import { Icone } from '../components/hublots/Icone';
import { CREDITS } from '../components/hublots/photos';
import logo from '../assets/images/usmba-logo-mini.png';

/** Gabarit des pages publiques : en-tete + pied de page. */
export default function PublicLayout() {
  const { t } = useTranslation();
  const [ancre, setAncre] = useState(null);
  const { pathname } = useLocation();

  // Une nouvelle page s'ouvre toujours en haut.
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  const liens = [
    { to: '/home/formations', icone: 'livre', libelle: t('home.nav.formations', 'Formations') },
    { to: '/home/laboratoires', icone: 'fiole', libelle: t('home.nav.laboratoires', 'Laboratoires') },
    { to: '/home/ced', icone: 'batiment', libelle: t('home.nav.ced', 'CED') },
    { to: '/home/calendrier', icone: 'calendrier', libelle: t('home.calendrier.calendrier', 'Calendrier') },
    { to: '/home/conseils', icone: 'ampoule', libelle: t('home.conseils.conseils', 'Conseils') },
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
              <Button key={lien.to} component={NavLink} to={lien.to} color="inherit" className="hb-lien"
                sx={{ '&.active': { color: 'primary.main' } }}>
                <Icone nom={lien.icone} />{lien.libelle}
              </Button>
            ))}
          </Stack>

          <LanguageSwitcher />
          <Bouton component={LienHublot} to="/connexion" variant="contained" sx={{ whiteSpace: 'nowrap' }}>
            {t('home.welcome.connecter', 'Se connecter')}
          </Bouton>
          <IconButton aria-label="Menu" color="primary" edge="end" sx={{ display: { md: 'none' } }} onClick={(e) => setAncre(e.currentTarget)}>
            <MenuIcon />
          </IconButton>
          <Menu anchorEl={ancre} open={Boolean(ancre)} onClose={() => setAncre(null)}>
            {liens.map((lien) => (
              <MenuItem key={lien.to} component={RouterLink} to={lien.to} onClick={() => setAncre(null)} sx={{ gap: 1.5 }}><Icone nom={lien.icone} />{lien.libelle}</MenuItem>
            ))}
          </Menu>
        </Toolbar>
      </AppBar>

      <Box component="main" sx={{ flexGrow: 1, pb: pathname === '/home' ? 0 : 6 }}>
        <Outlet />
      </Box>

      <Box component="footer" className="hb-marge" sx={{ bgcolor: '#12162C', color: 'white', py: 5 }}>
        <Typography variant="h6" gutterBottom>
          {t('home.description.USMBA', 'Université Sidi Mohamed Ben Abdellah Fès')}
        </Typography>
        <Typography variant="body2" sx={{ maxWidth: 720, lineHeight: 1.7 }}>
          {t('home.footer.description', '')}
        </Typography>
        <Typography variant="body2" sx={{ mt: 3 }}>© {new Date().getFullYear()} USMBA, eDoctorat</Typography>
        <Typography variant="body2" sx={{ mt: 1 }}>
          {t('home.photos.credits')}{' '}
          {CREDITS.map(({ auteur, lien }, n) => (
            <span key={lien}>{n > 0 && ' · '}<Link href={lien} color="inherit"><bdi dir="ltr">{auteur}</bdi></Link></span>
          ))}
        </Typography>
      </Box>
    </Box>
  );
}
