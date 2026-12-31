import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

import NotificationsOutlinedIcon from '@mui/icons-material/NotificationsOutlined';
import Alert from '@mui/material/Alert';
import Badge from '@mui/material/Badge';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Snackbar from '@mui/material/Snackbar';

import useActualisation from '../../hooks/useActualisation';

/**
 * Cloche du header. charger(signal) renvoie [{ id, titre, detail, chemin }].
 * lienComplet : { chemin, libelle } ajoute un lien en bas du menu.
 */
export default function MenuNotifications({ charger, lienComplet }) {
  const [alertes, setAlertes] = useState([]);
  const [ancre, setAncre] = useState(null);
  const { pathname } = useLocation();

  const [annonce, setAnnonce] = useState(null);
  const [version, setVersion] = useState(0);
  const connues = useRef(null);
  useActualisation(() => setVersion((valeur) => valeur + 1));

  // Rechargé à chaque changement de page et toutes les 30 secondes
  useEffect(() => {
    const controleur = new AbortController();
    charger(controleur.signal).then((liste) => {
      setAlertes(liste);
      // Une alerte apparue pendant la visite est annoncée ; celles déjà là à l'arrivée ne le sont pas
      const nouvelle = connues.current && liste.find((alerte) => !connues.current.has(alerte.id));
      connues.current = new Set(liste.map((alerte) => alerte.id));
      if (nouvelle) setAnnonce(nouvelle);
    }).catch(() => {
      // La cloche est une aide : une erreur ici ne doit pas gêner la page, qui affiche déjà les siennes
    });
    return () => controleur.abort();
  }, [charger, pathname, version]);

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
      <Snackbar
        open={Boolean(annonce)}
        autoHideDuration={8000}
        onClose={(_, raison) => { if (raison !== 'clickaway') setAnnonce(null); }}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          severity="info"
          variant="filled"
          sx={{ bgcolor: 'primary.main', color: 'primary.contrastText' }}
          onClose={() => setAnnonce(null)}
          action={annonce && (
            <Button color="inherit" size="small" component={Link} to={annonce.chemin} onClick={() => setAnnonce(null)}>Voir</Button>
          )}
        >
          <strong>{annonce?.titre}</strong>
          <br />
          {annonce?.detail}
        </Alert>
      </Snackbar>
    </>
  );
}
