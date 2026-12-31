import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import AppBar from '@mui/material/AppBar';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import LogoutIcon from '@mui/icons-material/LogoutOutlined';
import MenuIcon from '@mui/icons-material/MenuOutlined';

import useAuth from '../auth/useAuth';
import ChangerEspace from '../components/ChangerEspace';
import LanguageSwitcher from '../components/LanguageSwitcher';
import BandeauEspace from '../components/hublots/BandeauEspace';
import MenuHublots from '../components/hublots/MenuHublots';
import logo from '../assets/images/usmba-logo-mini.png';
import ThemeEspace from './ThemeEspace';

const LARGEUR_MENU = 272;

export default function DashboardLayout(props) {
  return <ThemeEspace><Gabarit {...props} /></ThemeEspace>;
}

function Gabarit({ titreCle, titre, menu }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const navigate = useNavigate();
  const mobile = useMediaQuery(theme.breakpoints.down('md'));
  const [menuOuvert, setMenuOuvert] = useState(false);
  const { utilisateur, logout } = useAuth();

  const nomEspace = titreCle ? t(titreCle, titre) : titre;
  const nomAffiche = [utilisateur?.prenom, utilisateur?.nom].filter(Boolean).join(' ');

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Drawer
        variant={mobile ? 'temporary' : 'permanent'}
        open={mobile ? menuOuvert : true}
        onClose={() => setMenuOuvert(false)}
        sx={{
          width: { md: LARGEUR_MENU },
          flexShrink: 0,
          '& .MuiDrawer-paper': { width: LARGEUR_MENU, boxSizing: 'border-box', border: 0 },
        }}
      >
        <MenuHublots>
          <Stack direction="row" sx={{ gap: 1.5, alignItems: 'center', px: 2.5, py: 2.5 }}>
            <Box component="img" src={logo} alt="USMBA" sx={{ width: 46, height: 46, objectFit: 'contain' }} />
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontWeight: 700, fontSize: 18, lineHeight: 1.2 }}>eDoctorat</Typography>
              <Typography variant="body2" sx={{ opacity: 0.85 }}>{nomEspace}</Typography>
            </Box>
          </Stack>
          <List component="nav" aria-label={nomEspace} sx={{ px: 1.5 }}>
            {menu.map((item) => (
              <ListItemButton key={item.chemin} component={NavLink} to={item.chemin}
                onClick={() => setMenuOuvert(false)} sx={{ minHeight: 46 }}>
                <ListItemIcon sx={{ minWidth: 40 }}>{item.icone}</ListItemIcon>
                <ListItemText primary={item.cle ? t(item.cle, item.libelle) : item.libelle} />
              </ListItemButton>
            ))}
          </List>
        </MenuHublots>
      </Drawer>

      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Toolbar sx={{ gap: { xs: 0.5, sm: 1.5 } }}>
            {mobile && (
              <IconButton edge="start" color="primary" aria-label={t('espaces.ouvrir_menu', 'Ouvrir le menu')} onClick={() => setMenuOuvert(true)}>
                <MenuIcon />
              </IconButton>
            )}
            <Box sx={{ flexGrow: 1 }} />
            <ChangerEspace />
            <LanguageSwitcher />
            <Avatar src={utilisateur?.pathPhoto || undefined} sx={{ width: 34, height: 34, bgcolor: 'primary.main', fontSize: 15 }}>
              {nomAffiche.charAt(0) || undefined}
            </Avatar>
            <Typography variant="body2" sx={{ fontWeight: 600, display: { xs: 'none', lg: 'block' } }}>{nomAffiche}</Typography>
            <Button color="inherit" aria-label={t('candidat.deconnexion', 'Déconnexion')} sx={{ whiteSpace: 'nowrap', minWidth: 44 }}
              onClick={() => { logout(); navigate('/connexion', { replace: true }); }}>
              <LogoutIcon sx={{ display: { sm: 'none' } }} />
              <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>{t('candidat.deconnexion', 'Déconnexion')}</Box>
            </Button>
          </Toolbar>
        </AppBar>
        <BandeauEspace espace={nomEspace} personne={nomAffiche} menu={menu} />
        <Box component="main" className="hb-corps" sx={{ p: { xs: 2, sm: 3, lg: 4 }, maxWidth: 1500, mx: 'auto' }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
