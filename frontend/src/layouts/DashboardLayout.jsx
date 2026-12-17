import { NavLink, Outlet } from 'react-router-dom';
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

import logo from '../assets/images/usmba-logo-mini.png';

const LARGEUR_MENU = 260;

/**
 * Gabarit du tableau de bord, commun a tous les roles.
 * titre : le texte affiche en haut
 * menu  : [{ chemin, libelle, icone }]
 */
export default function DashboardLayout({
  titre,
  menu,
  nomUtilisateur = 'Salma Amrani',
  onDeconnexion,
}) {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>

      {/* Barre du haut */}
      <AppBar position="fixed" sx={{ zIndex: (t) => t.zIndex.drawer + 1 }}>
        <Toolbar>
          <Box
            component="img"
            src={logo}
            alt="USMBA"
            sx={{ height: 36, mr: 2, bgcolor: 'white', borderRadius: 1, p: 0.5 }}
          />
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            {titre}
          </Typography>
          <Avatar sx={{ width: 32, height: 32, mr: 1 }} />
          <Typography sx={{ mr: 2, display: { xs: 'none', sm: 'block' } }}>
            {nomUtilisateur}
          </Typography>
          <Button color="inherit" onClick={onDeconnexion}>Deconnexion</Button>
        </Toolbar>
      </AppBar>

      {/* Menu de gauche */}
      <Drawer
        variant="permanent"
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
                  borderRight: 3,
                  borderColor: 'primary.main',
                },
              }}
            >
              <ListItemIcon>{item.icone}</ListItemIcon>
              <ListItemText primary={item.libelle} />
            </ListItemButton>
          ))}
        </List>
      </Drawer>

      {/* Contenu de la page */}
      <Box component="main" sx={{ flexGrow: 1, p: 3, bgcolor: 'background.default' }}>
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  );
}