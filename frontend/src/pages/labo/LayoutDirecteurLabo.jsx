import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';

import useAuth from '../../auth/useAuth';
import ConfirmDialog from '../../components/ConfirmDialog';
import BandeauEspace from '../../components/hublots/BandeauEspace';
import MenuHublots from '../../components/hublots/MenuHublots';
import logo from '../../assets/images/usmba-logo-mini.png';
import EventNoteOutlinedIcon from '@mui/icons-material/EventNoteOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import MenuOutlinedIcon from '@mui/icons-material/MenuOutlined';
import SwapHorizOutlinedIcon from '@mui/icons-material/SwapHorizOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import HowToRegOutlinedIcon from '@mui/icons-material/HowToRegOutlined';
import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';
import AppBar from '@mui/material/AppBar';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { alpha, useTheme } from '@mui/material/styles';

const LARGEUR_MENU = 288;

const menuDirecteurLabo = [
  {
    chemin: '/directeur-labo/commissions',
    libelle: 'Commissions du laboratoire',
    icone: <EventNoteOutlinedIcon />,
  },
  {
    chemin: '/directeur-labo/sujets',
    libelle: 'Sujets du laboratoire',
    icone: <MenuBookOutlinedIcon />,
  },
  {
    chemin: '/directeur-labo/candidats',
    libelle: 'Candidats du laboratoire',
    icone: <GroupsOutlinedIcon />,
  },
  {
    chemin: '/directeur-labo/resultats',
    libelle: 'Résultats',
    icone: <AssessmentOutlinedIcon />,
  },
  {
    chemin: '/directeur-labo/inscrits',
    libelle: 'Candidats inscrits',
    icone: <HowToRegOutlinedIcon />,
  },
  {
    chemin: '/directeur-labo/pv',
    libelle: 'PV global',
    icone: <PictureAsPdfOutlinedIcon />,
  },
];

export default function LayoutDirecteurLabo() {
  const { utilisateur, roles = [], changerRole, logout } = useAuth();
  const theme = useTheme();
  const mobile = useMediaQuery(theme.breakpoints.down('md'));
  const location = useLocation();
  const navigate = useNavigate();
  const [menuMobileOuvert, setMenuMobileOuvert] = useState(false);
  const [confirmationDeconnexion, setConfirmationDeconnexion] = useState(false);

  const nomUtilisateur = [utilisateur?.prenom, utilisateur?.nom].filter(Boolean).join(' ')
    || utilisateur?.email
    || 'Compte laboratoire';
  const initiale = nomUtilisateur.charAt(0).toLocaleUpperCase('fr');
  const peutRejoindreEspaceProfesseur = roles.includes('professeur');

  function fermerMenuMobile() {
    if (mobile) setMenuMobileOuvert(false);
  }

  function ouvrirEspaceProfesseur() {
    if (!peutRejoindreEspaceProfesseur) return;
    changerRole('professeur');
    navigate('/professeur/tableau-de-bord');
  }

  const contenuMenu = (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', minHeight: 72, px: 2.5 }}>
        <Box
          component="img"
          src={logo}
          alt="USMBA"
          sx={{ width: 42, height: 42, objectFit: 'contain' }}
        />
        <Box>
          <Typography variant="subtitle1" fontWeight={800} lineHeight={1.2}>
            eDoctorat
          </Typography>
          <Typography variant="caption" color="text.secondary">
            USMBA · Espace laboratoire
          </Typography>
        </Box>
      </Stack>
      <Divider />
      <Typography
        variant="overline"
        color="text.secondary"
        fontWeight={700}
        sx={{ px: 2.5, pt: 2, pb: 0.75, letterSpacing: 1.1 }}
      >
        Navigation
      </Typography>
      <List component="nav" aria-label="Navigation du laboratoire" sx={{ px: 1.25, pt: 0 }}>
        {menuDirecteurLabo.map((item) => {
          const actif = location.pathname.startsWith(item.chemin);
          return (
            <ListItemButton
              key={item.chemin}
              component={NavLink}
              to={item.chemin}
              selected={actif}
              aria-current={actif ? 'page' : undefined}
              onClick={fermerMenuMobile}
              sx={{
                minHeight: 46,
                mb: 0.5,
                borderRadius: 2,
                '&.Mui-selected': {
                  color: 'primary.main',
                  bgcolor: alpha(theme.palette.primary.main, 0.09),
                },
                '&.Mui-selected:hover': {
                  bgcolor: alpha(theme.palette.primary.main, 0.13),
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 42, color: actif ? 'primary.main' : 'text.secondary' }}>
                {item.icone}
              </ListItemIcon>
              <ListItemText
                primary={item.libelle}
                primaryTypographyProps={{ fontSize: 14, fontWeight: actif ? 700 : 500 }}
              />
            </ListItemButton>
          );
        })}
      </List>
      <Box sx={{ flexGrow: 1 }} />
      <Divider />
      <Typography variant="caption" color="text.secondary" sx={{ px: 2.5, py: 1.75 }}>
        Administration du laboratoire
      </Typography>
    </Box>
  );

  return (
    <>
      <AppBar
        position="fixed"
        color="inherit"
        elevation={0}
        sx={{
          width: { md: `calc(100% - ${LARGEUR_MENU}px)` },
          ml: { md: `${LARGEUR_MENU}px` },
          borderBottom: 1,
          borderColor: 'divider',
          bgcolor: alpha(theme.palette.background.paper, 0.96),
          backdropFilter: 'blur(10px)',
          zIndex: theme.zIndex.drawer + 1,
        }}
      >
        <Toolbar sx={{ minHeight: { xs: '64px !important', md: '72px !important' }, px: { xs: 1.5, sm: 3 } }}>
          {mobile && (
            <IconButton
              edge="start"
              color="primary"
              aria-label="Ouvrir le menu de navigation"
              aria-expanded={menuMobileOuvert}
              onClick={() => setMenuMobileOuvert(true)}
              sx={{ mr: 1 }}
            >
              <MenuOutlinedIcon />
            </IconButton>
          )}
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Typography variant="subtitle1" fontWeight={800} noWrap>
              Espace directeur de laboratoire
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' } }}>
              Gestion académique · USMBA
            </Typography>
          </Box>
          <Stack direction="row" spacing={{ xs: 0.5, sm: 1 }} sx={{ alignItems: 'center' }}>
            {peutRejoindreEspaceProfesseur && (
              <Button
                color="primary"
                startIcon={<SwapHorizOutlinedIcon />}
                onClick={ouvrirEspaceProfesseur}
                sx={{ display: { xs: 'none', sm: 'inline-flex' }, whiteSpace: 'nowrap' }}
              >
                Espace professeur
              </Button>
            )}
            <Box sx={{ textAlign: 'right', display: { xs: 'none', md: 'block' }, maxWidth: 220 }}>
              <Typography variant="body2" fontWeight={700} noWrap>{nomUtilisateur}</Typography>
              <Typography variant="caption" color="text.secondary">Directeur de laboratoire</Typography>
            </Box>
            <Avatar
              aria-label={`Compte de ${nomUtilisateur}`}
              sx={{ width: 36, height: 36, bgcolor: 'primary.main', fontSize: 14, fontWeight: 700 }}
            >
              {initiale}
            </Avatar>
            <Button
              color="inherit"
              startIcon={<LogoutOutlinedIcon />}
              onClick={() => setConfirmationDeconnexion(true)}
              sx={{ display: { xs: 'none', sm: 'inline-flex' }, whiteSpace: 'nowrap' }}
            >
              Déconnexion
            </Button>
            {peutRejoindreEspaceProfesseur && (
              <IconButton
                color="primary"
                aria-label="Ouvrir l’espace professeur"
                onClick={ouvrirEspaceProfesseur}
                sx={{ display: { xs: 'inline-flex', sm: 'none' } }}
              >
                <SwapHorizOutlinedIcon />
              </IconButton>
            )}
            <IconButton
              color="primary"
              aria-label="Se déconnecter"
              onClick={() => setConfirmationDeconnexion(true)}
              sx={{ display: { xs: 'inline-flex', sm: 'none' } }}
            >
              <LogoutOutlinedIcon />
            </IconButton>
          </Stack>
        </Toolbar>
      </AppBar>

      <Drawer
        variant={mobile ? 'temporary' : 'permanent'}
        open={mobile ? menuMobileOuvert : undefined}
        onClose={() => setMenuMobileOuvert(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          position: { md: 'fixed' },
          left: { md: 0 },
          width: { md: LARGEUR_MENU },
          height: { md: '100vh' },
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: LARGEUR_MENU,
            boxSizing: 'border-box',
            borderRightColor: 'divider',
            top: mobile ? 64 : 0,
            height: mobile ? 'calc(100% - 64px)' : '100%',
          },
        }}
      >
        <MenuHublots>{contenuMenu}</MenuHublots>
      </Drawer>

      <Box
        component="main"
        sx={{
          ml: { md: `${LARGEUR_MENU}px` },
          pt: { xs: '64px', md: '72px' },
          minHeight: '100vh',
          bgcolor: 'background.default',
        }}
      >
        <BandeauEspace espace="Espace directeur de laboratoire" personne={nomUtilisateur} menu={menuDirecteurLabo} />
        <Box className="hb-corps" sx={{ maxWidth: 1600, mx: 'auto', p: { xs: 2, sm: 3, lg: 4 } }}>
          <Outlet />
        </Box>
      </Box>

      <ConfirmDialog
        ouvert={confirmationDeconnexion}
        titre="Confirmer la déconnexion"
        message="Voulez-vous vraiment fermer votre session ?"
        texteConfirmer="Déconnexion"
        onConfirmer={() => {
          setConfirmationDeconnexion(false);
          logout();
          navigate('/connexion', { replace: true });
        }}
        onAnnuler={() => setConfirmationDeconnexion(false)}
      />
    </>
  );
}
