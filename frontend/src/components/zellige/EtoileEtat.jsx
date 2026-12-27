import Box from '@mui/material/Box';

import { COULEURS as C } from '../../theme';
import { etoile } from './geometrie';

const POINTS = etoile(46);

/** Validé : etoile pleine et cochee. Incomplet : a moitie remplie. A controler : vide. */
export default function EtoileEtat({ etat, taille = 40 }) {
  return (
    <Box component="svg" viewBox="-50 -50 100 100" aria-hidden="true" sx={{ width: taille, height: taille, display: 'block', flexShrink: 0 }}>
      {etat === 'VALIDE' ? (
        <>
          <polygon points={POINTS} fill={C.vert} />
          <path d="M-17 1 L-5 13 L18 -12" fill="none" stroke="white" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : (
        <>
          <polygon points={POINTS} fill="white" />
          {etat === 'INCOMPLET' && (
            <svg x="-50" y="0" width="100" height="50" viewBox="-50 0 100 50"><polygon points={POINTS} fill={C.safran} /></svg>
          )}
          <polygon points={POINTS} fill="none" stroke={C.cobalt} strokeWidth="5" strokeLinejoin="round" />
        </>
      )}
    </Box>
  );
}
