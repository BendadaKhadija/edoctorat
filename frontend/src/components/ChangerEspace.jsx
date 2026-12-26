import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Button from '@mui/material/Button';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import SwapHorizIcon from '@mui/icons-material/SwapHorizOutlined';

import { espacesDe } from '../auth/espaces';
import useAuth from '../auth/useAuth';

/**
 * Passer d'un role a l'autre sans se reconnecter (demande du prof).
 * N'affiche rien si le compte n'a qu'un seul espace.
 */
export default function ChangerEspace() {
  const { roles, changerRole } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [ancre, setAncre] = useState(null);
  const espaces = espacesDe(roles);

  if (espaces.length < 2) return null;

  function ouvrir(espace) {
    setAncre(null);
    changerRole(espace.role);
    navigate(espace.chemin);
  }

  return (
    <>
      <Button color="primary" startIcon={<SwapHorizIcon />} aria-haspopup="menu" aria-expanded={Boolean(ancre)}
        onClick={(e) => setAncre(e.currentTarget)} sx={{ whiteSpace: 'nowrap', minWidth: 44 }}>
        Changer d'espace
      </Button>
      <Menu anchorEl={ancre} open={Boolean(ancre)} onClose={() => setAncre(null)}>
        {espaces.map((e) => (
          <MenuItem key={e.role} selected={pathname.split('/')[1] === e.chemin.split('/')[1]} onClick={() => ouvrir(e)}>{e.nom}</MenuItem>
        ))}
      </Menu>
    </>
  );
}
