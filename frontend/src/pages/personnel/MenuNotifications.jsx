import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

import NotificationsOutlinedIcon from '@mui/icons-material/NotificationsOutlined';
import Badge from '@mui/material/Badge';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';

/**
 * Cloche du header. charger(signal) renvoie [{ id, titre, detail, chemin }].
 * lienComplet : { chemin, libelle } ajoute un lien en bas du menu.
 */
export default function MenuNotifications({ charger, lienComplet }) {
  const [alertes, setAlertes] = useState([]);
  const [ancre, setAncre] = useState(null);
  const { pathname } = useLocation();

  // Rechargé à chaque changement de page, pour suivre ce qui vient d'être traité
  useEffect(() => {
    const controleur = new AbortController();
    charger(controleur.signal).then(setAlertes).catch(() => {
      // La cloche est une aide : une erreur ici ne doit pas gêner la page, qui affiche déjà les siennes
    });
    return () => controleur.abort();
  }, [charger, pathname]);

  const fermer = () => setAncre(null);

  return (
    <>
      <IconButton
        color="primary"
        aria-label={alertes.length ? `Notifications : ${alertes.length}` : 'Notifications'}
        aria-haspopup="menu"
        onClick={(event) => setAncre(event.currentTarget)}
      >
        <Badge badgeContent={alertes.length} color="secondary">
          <NotificationsOutlinedIcon />
        </Badge>
      </IconButton>
      <Menu
        anchorEl={ancre}
        open={Boolean(ancre)}
        onClose={fermer}
        slotProps={{ paper: { sx: { width: 340, maxWidth: 'calc(100vw - 32px)' } } }}
      >
        {alertes.map((alerte) => (
          <MenuItem key={alerte.id} component={Link} to={alerte.chemin} onClick={fermer} sx={{ whiteSpace: 'normal' }}>
            <ListItemText primary={alerte.titre} secondary={alerte.detail} />
          </MenuItem>
        ))}
        {!alertes.length && <MenuItem disabled>Rien à traiter pour le moment</MenuItem>}
        {lienComplet && <Divider />}
        {lienComplet && (
          <MenuItem component={Link} to={lienComplet.chemin} onClick={fermer}>{lienComplet.libelle}</MenuItem>
        )}
      </Menu>
    </>
  );
}
