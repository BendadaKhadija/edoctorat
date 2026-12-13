import { NavLink, Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@mui/material/styles';
import AppBar from '@mui/material/AppBar';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Drawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import useAuth from '../auth/useAuth';
import LanguageSwitcher from '../components/LanguageSwitcher';
import logo from '../assets/images/usmba-logo-mini.png';

const LARGEUR_MENU = 260;

export default function DashboardLayout({ titreCle, titre, menu }) {
  const { t } = useTranslation();
  const theme = useTheme();
    const { utilisateur, logout } = useAuth();
  const nomAffiche = utilisateur
    ? `${utilisateur.prenom ?? ''} ${utilisateur.nom ?? ''}`.trim()
    : '';

  // MUI 9 ne retourne plus le Drawer tout seul : on lui dit le cote.
  const cote = theme.direction === 'rtl' ? 'right' : 'left';

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <AppBar position="fixed" sx={{ zIndex: (th) => th.zIndex.drawer + 1 }}>
        <Toolbar>
          <Box
            component="img"
            src={logo}
            alt="USMBA"
            sx={{ height: 36, marginInlineEnd: 2, bgcolor: 'white', borderRadius: 1, p: 0.5 }}
          />
           <Typography variant="h6" sx={{ flexGrow: 1 }}>
            {titreCle ? t(titreCle, titre) : titre}
          </Typography>

          <LanguageSwitcher surFondSombre />

                    <Avatar src={utilisateur?.pathPhoto || undefined} sx={{ width: 32, height: 32, mx: 1 }} />
          <Typography sx={{ marginInlineEnd: 2, display: { xs: 'none', sm: 'block' } }}>
            {nomAffiche}
          </Typography>
          <Button color="inherit" onClick={logout}>
            {t('candidat.deconnexion', 'Deconnexion')}
          </Button>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="permanent"
        anchor={cote}
        sx={{
          width: LARGEUR_MENU,
          flexShrink: 0,
          '& .MuiDrawer-paper': { width: LARGEUR_MENU, boxSizing: 'border-box' },
        }}
      >
        <Toolbar />
        <List>
          {menu.map((item) => (
            <ListItemButton
              key={item.chemin}
              component={NavLink}
              to={item.chemin}
              sx={{
                '&.active': {
                  bgcolor: 'action.selected',
                  borderInlineEnd: 3,
                  borderColor: 'primary.main',
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 40 }}>{item.icone}</ListItemIcon>
              <ListItemText primary={item.cle ? t(item.cle, item.libelle) : item.libelle} />
            </ListItemButton>
          ))}
        </List>
      </Drawer>

      <Box
        component="main"
        sx={{ flexGrow: 1, minWidth: 0, p: 3, bgcolor: 'background.default' }}
      >
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  );
}