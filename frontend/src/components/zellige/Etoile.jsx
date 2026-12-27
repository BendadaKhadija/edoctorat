import Box from '@mui/material/Box';

import { etoile } from './geometrie';

const POINTS = etoile(48);

/** Une etoile seule, avec un texte court au centre (initiales, numero...). */
export default function Etoile({ taille = 64, fond = 'primary.main', couleur = 'white', contour = false, children, sx }) {
  return (
    <Box sx={{ position: 'relative', width: taille, height: taille, flexShrink: 0, display: 'grid', placeItems: 'center', ...sx }}>
      <Box component="svg" viewBox="-50 -50 100 100" aria-hidden="true"
        sx={{ position: 'absolute', inset: 0, color: fond }}>
        <polygon points={POINTS} fill={contour ? 'none' : 'currentColor'} stroke="currentColor" strokeWidth={contour ? 4 : 0} />
      </Box>
      <Box component="span" sx={{ position: 'relative', color: contour ? fond : couleur, fontWeight: 700, fontSize: taille * 0.22, lineHeight: 1 }}>
        {children}
      </Box>
    </Box>
  );
}
