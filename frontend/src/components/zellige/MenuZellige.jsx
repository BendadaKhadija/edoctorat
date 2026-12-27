import Box from '@mui/material/Box';

import { COULEURS as C } from '../../theme';
import Zellige from './Zellige';

/**
 * Habille le contenu d'un menu lateral : fond cobalt, mosaique en bas, page active en blanc.
 * Commun aux trois gabarits (DashboardLayout, LayoutProfesseur, LayoutDirecteurLabo).
 */
export default function MenuZellige({ children }) {
  return (
    <Box
      sx={{
        minHeight: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: C.cobalt,
        color: 'white',
        '& > .menu-contenu': { flexGrow: 1, minHeight: '0 !important' },
        // Les pages mettent leurs propres couleurs (texte gris...) : sur le cobalt on les remplace.
        '& .MuiTypography-root': { color: 'inherit !important' },
        '& .MuiDivider-root': { borderColor: 'rgba(255,255,255,0.2)' },
        '& img': { bgcolor: 'white', borderRadius: 1, p: 0.5 },
        '& .MuiListItemButton-root': { color: 'white', borderRadius: 2, mb: 0.5 },
        '& .MuiListItemIcon-root': { color: `${C.ciel} !important` },
        '& .MuiListItemButton-root:hover': { bgcolor: 'rgba(255,255,255,0.12) !important' },
        '& .MuiListItemButton-root.Mui-selected, & .MuiListItemButton-root.active': {
          bgcolor: 'white !important',
          color: `${C.cobalt} !important`,
        },
        '& .Mui-selected .MuiListItemIcon-root, & .active .MuiListItemIcon-root': { color: `${C.rouge} !important` },
        '& .MuiListItemButton-root.Mui-focusVisible': { outline: `3px solid ${C.safran}` },
      }}
    >
      <Box className="menu-contenu">{children}</Box>
      <Box sx={{ height: 148, flexShrink: 0, overflow: 'hidden' }}>
        <Zellige colonnes={6} lignes={3} graine={4} />
      </Box>
    </Box>
  );
}
