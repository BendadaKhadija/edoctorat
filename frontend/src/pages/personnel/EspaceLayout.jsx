import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';

import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import MenuOutlinedIcon from '@mui/icons-material/MenuOutlined';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import AppBar from '@mui/material/AppBar';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import MuiLink from '@mui/material/Link';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';

import logo from '../../assets/images/usmba-logo-mini.png';
import useAuth from '../../auth/useAuth';
import ChangerEspace from '../../components/ChangerEspace';
import ConfirmDialog from '../../components/ConfirmDialog';
import BandeauEspace from '../../components/hublots/BandeauEspace';
import MenuHublots from '../../components/hublots/MenuHublots';
import ThemeEspace from '../../layouts/ThemeEspace';
import MenuNotifications from './MenuNotifications';
import { urlMedia } from './photo';
import RechercheRapide from './RechercheRapide';

const LARGEUR = 272;
const HAUTEUR = 68;

/**
 * Gabarit commun des espaces professeur et directeur de laboratoire.
 * sections : [{ titre?, liens: [{ chemin, libelle, icone, aussi? }] }]
 *            aussi : autres débuts d'adresse qui activent ce lien
 */
export default function EspaceLayout(props) {
  return <ThemeEspace><Gabarit {...props} /></ThemeEspace>;
}

function Gabarit({ titre, role, cheminProfil, sections, chargerAlertes, lienNotifications, chargerRecherche }) {
  const { utilisateur, logout } = useAuth();
  const theme = useTheme();
  const mobile = useMediaQuery(theme.breakpoints.down('md'));
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [menuOuvert, setMenuOuvert] = useState(false);
  const [ancreCompte, setAncreCompte] = useState(null);
  const [deconnexion, setDeconnexion] = useState(false);

  const nom = [utilisateur?.prenom, utilisateur?.nom].filter(Boolean).join(' ') || utilisateur?.email || role;
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  const liens = sections.flatMap((section) => section.liens);
  const estActif = ({ chemin, aussi = [] }) => [chemin, ...aussi]
    .some((debut) => pathname === debut || pathname.startsWith(`${debut}/`));

  function demanderDeconnexion() {
    setAncreCompte(null);
    setDeconnexion(true);
  }

  const lien = (item) => {
    const actif = estActif(item);
    return (
      <ListItemButton
        key={item.chemin}
        component={NavLink}
        to={item.chemin}
        selected={actif}
        aria-current={actif ? 'page' : undefined}
        onClick={() => setMenuOuvert(false)}
      >
        <ListItemIcon>{item.icone}</ListItemIcon>
        <ListItemText
          primary={item.libelle}
          slotProps={{ primary: { sx: { fontSize: 15 } } }}
        />
      </ListItemButton>
    );
  };

  const menu = (
    <MenuHublots>
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', minHeight: HAUTEUR, px: 2 }}>
          <Box component="img" src={logo} alt="" sx={{ width: 40, height: 40, objectFit: 'contain' }} />
          <Box>
            <Typography sx={{ fontWeight: 700, lineHeight: 1.2 }}>eDoctorat</Typography>
            <Typography variant="caption" color="text.secondary">USMBA · Fès</Typography>
          </Box>
        </Stack>
        <Box id="menu-espace" sx={{ px: 1.25, flexGrow: 1 }}>
          {sections.map((section, index) => (
            <List
              key={section.titre ?? index}
              component="nav"
              aria-label={section.titre ?? `Menu ${titre}`}
              subheader={section.titre && (
                <Typography variant="body2" color="text.secondary" sx={{ px: 1.5, pt: 1, pb: 0.75 }}>{section.titre}</Typography>
              )}
              sx={{ py: 0.5 }}
            >
              {section.liens.map(lien)}
            </List>
          ))}
        </Box>
        <List sx={{ px: 1.25, borderTop: 1, borderColor: 'divider' }}>
          <ListItemButton onClick={demanderDeconnexion}>
            <ListItemIcon><LogoutOutlinedIcon /></ListItemIcon>
            <ListItemText primary="Déconnexion" slotProps={{ primary: { sx: { fontSize: 15 } } }} />
          </ListItemButton>
        </List>
      </Box>
    </MenuHublots>
  );

  return (
    <>
      <AppBar
        position="fixed"
        color="inherit"
        elevation={0}
        sx={{
          width: { md: `calc(100% - ${LARGEUR}px)` },
          ml: { md: `${LARGEUR}px` },
          borderBottom: 1,
          borderColor: 'divider',
          bgcolor: 'background.paper',
        }}
      >
        <Toolbar sx={{ minHeight: `${HAUTEUR}px !important`, px: { xs: 1, sm: 3 }, gap: { xs: 0.25, sm: 1 } }}>
          {mobile && (
            <IconButton
              color="primary"
              aria-label="Ouvrir le menu"
              aria-controls="menu-espace"
              aria-expanded={menuOuvert}
              onClick={() => setMenuOuvert(true)}
            >
              <MenuOutlinedIcon />
            </IconButton>
          )}
          <Typography component="p" noWrap sx={{ flexGrow: 1, fontWeight: 650, visibility: { xs: 'hidden', sm: 'visible' } }}>
            {titre}
          </Typography>
          <RechercheRapide pages={liens} charger={chargerRecherche} />
          <ChangerEspace />
          <MenuNotifications charger={chargerAlertes} lienComplet={lienNotifications} />
          <ButtonBase
            aria-label={`Compte de ${nom}`}
            aria-haspopup="menu"
            onClick={(event) => setAncreCompte(event.currentTarget)}
            sx={{ borderRadius: 2, p: 0.75, gap: 1.25, '&:hover': { bgcolor: 'action.hover' }, '&.Mui-focusVisible': { outline: '3px solid', outlineColor: 'warning.main' } }}
          >
            <Avatar src={urlMedia(utilisateur?.pathPhoto)} alt="" sx={{ width: 38, height: 38, bgcolor: 'primary.main', fontSize: 15 }}>
              {nom.charAt(0).toLocaleUpperCase('fr')}
            </Avatar>
            <Box sx={{ textAlign: 'start', display: { xs: 'none', lg: 'block' } }}>
              <Typography variant="body2" noWrap sx={{ fontWeight: 650, maxWidth: 200 }}>{nom}</Typography>
              <Typography variant="caption" color="text.secondary">{role}</Typography>
            </Box>
          </ButtonBase>
          <Menu anchorEl={ancreCompte} open={Boolean(ancreCompte)} onClose={() => setAncreCompte(null)}>
            <MenuItem component={Link} to={cheminProfil} onClick={() => setAncreCompte(null)}>
              <ListItemIcon><PersonOutlineOutlinedIcon fontSize="small" /></ListItemIcon>
              Mon profil
            </MenuItem>
            <MenuItem onClick={demanderDeconnexion}>
              <ListItemIcon><LogoutOutlinedIcon fontSize="small" /></ListItemIcon>
              Déconnexion
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      <Drawer
        variant={mobile ? 'temporary' : 'permanent'}
        open={mobile ? menuOuvert : true}
        onClose={() => setMenuOuvert(false)}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: LARGEUR, boxSizing: 'border-box', border: 0 } }}
      >
        {menu}
      </Drawer>

      <Box component="main" sx={{ ml: { md: `${LARGEUR}px` }, pt: `${HAUTEUR}px`, minHeight: '100vh' }}>
        <BandeauEspace espace={titre} personne={nom} menu={liens} />
        {/* key : chaque page rejoue son entrée */}
        <Box key={pathname} className="hb-corps" sx={{ maxWidth: 1440, mx: 'auto', p: { xs: 2, sm: 3 } }}>
          <Outlet />
        </Box>
        <Stack
          component="footer"
          direction={{ xs: 'column', sm: 'row' }}
          spacing={{ xs: 1, sm: 3 }}
          sx={{ px: 3, py: 2.5, borderTop: 1, borderColor: 'divider', bgcolor: 'background.paper' }}
        >
          <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }}>Université Sidi Mohamed Ben Abdellah, Pôle des études doctorales</Typography>
          <MuiLink component={Link} to="/home/calendrier" variant="body2">Calendrier</MuiLink>
          <MuiLink component={Link} to="/home/formations" variant="body2">Formations doctorales</MuiLink>
          <MuiLink component={Link} to="/home/conseils" variant="body2">Conseils</MuiLink>
        </Stack>
      </Box>

      <ConfirmDialog
        ouvert={deconnexion}
        titre="Se déconnecter"
        message="Voulez-vous vraiment fermer votre session ?"
        texteConfirmer="Déconnexion"
        onConfirmer={() => {
          setDeconnexion(false);
          logout();
          navigate('/connexion', { replace: true });
        }}
        onAnnuler={() => setDeconnexion(false)}
      />
    </>
  );
}
