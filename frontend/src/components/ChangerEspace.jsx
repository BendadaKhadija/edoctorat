import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import SwapHorizIcon from '@mui/icons-material/SwapHorizOutlined';

import { espacesDe } from '../auth/espaces';
import useAuth from '../auth/useAuth';
import { COULEUR_ESPACE } from '../theme';

/**
 * Passer d'un role a l'autre sans se reconnecter (demande du prof).
 * N'affiche rien si le compte n'a qu'un seul espace.
 */
export default function ChangerEspace() {
  const { t } = useTranslation();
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
      <Button color="primary" startIcon={<SwapHorizIcon />} aria-label={t('espaces.changer')} aria-haspopup="menu" aria-expanded={Boolean(ancre)}
        onClick={(e) => setAncre(e.currentTarget)} sx={{ whiteSpace: 'nowrap', minWidth: 44, '& .MuiButton-startIcon': { ml: { xs: 0, sm: -0.5 }, mr: { xs: 0, sm: 1 } } }}>
        <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>{t('espaces.changer')}</Box>
      </Button>
      <Menu anchorEl={ancre} open={Boolean(ancre)} onClose={() => setAncre(null)}>
        {espaces.map((e) => (
          <MenuItem key={e.role} selected={pathname.split('/')[1] === e.chemin.split('/')[1]} onClick={() => ouvrir(e)}>
            <Box component="span" aria-hidden="true" sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: COULEUR_ESPACE[e.chemin.split('/')[1]], marginInlineEnd: 1.5 }} />
            {t(`espaces.${e.role}`, e.nom)}</MenuItem>
        ))}
      </Menu>
    </>
  );
}
