import { useMemo } from 'react';
import Box from '@mui/material/Box';

import { COULEURS as C } from '../../theme';
import { croix, etoile, hasard } from './geometrie';

const ETOILE = etoile(48);
const ETOILE_MOYENNE = etoile(31);
const COEUR = etoile(14);
const CROIX = croix();

// [etoile, etoile interieure, coeur]
const EMAUX = [
  [C.email, C.cobalt, C.safran],
  [C.email, C.vert, C.email],
  [C.ciel, C.email, C.cobalt],
  [C.email, C.cobaltClair, C.email],
  [C.vert, C.email, C.vert],
  [C.safran, C.email, C.rouge],
  [C.email, C.rouge, C.email],
];
const POIDS = [0.3, 0.48, 0.64, 0.78, 0.9, 0.96, 1];

/**
 * Mosaique decorative (cachee aux lecteurs d'ecran).
 * colonnes, lignes : nombre d'etoiles
 * disperse : la mosaique se defait du cote du texte (page d'accueil)
 * manque   : [colonne, ligne] d'une piece absente (page 404)
 * anime    : les pieces se posent une par une
 */
export default function Zellige({ colonnes = 6, lignes = 6, graine = 1, disperse = false, manque, anime = false, sx }) {
  const pieces = useMemo(() => {
    const liste = [];
    for (let y = 0; y <= lignes; y += 1) {
      for (let x = 0; x <= colonnes; x += 1) {
        // Plus on va vers le texte, moins il y a de pieces.
        const presence = disperse ? (x + 0.6) / (colonnes * 0.55) : 1;
        const delai = `${(x + y) * 45}ms`;
        const coupee = disperse && x === 0; // une demi-croix au milieu du fond uni ferait une erreur
        if (!coupee && hasard(x, y, graine + 9) < presence) {
          liste.push({ cle: `c${x}-${y}`, type: 'croix', x: x * 100, y: y * 100, delai,
            fond: hasard(x, y, graine + 3) < 0.72 ? C.cobaltFonce : C.cobaltClair });
        }
        if (hasard(x, y, graine + 5) < presence && !(manque && manque[0] === x && manque[1] === y)) {
          const h = hasard(x, y, graine);
          liste.push({ cle: `e${x}-${y}`, type: 'etoile', x: x * 100 + 50, y: y * 100 + 50, delai,
            fond: EMAUX[POIDS.findIndex((p) => h <= p)] });
        }
      }
    }
    return liste;
  }, [colonnes, lignes, graine, disperse, manque]);

  return (
    <Box
      component="svg"
      aria-hidden="true"
      className={`zellige-miroir${anime ? ' zellige-anime' : ''}`}
      viewBox={`0 0 ${colonnes * 100} ${lignes * 100}`}
      preserveAspectRatio="xMidYMid slice"
      sx={{ display: 'block', width: '100%', height: '100%', ...sx }}
    >
      {pieces.map((p) => (
        <g key={p.cle} transform={`translate(${p.x} ${p.y})`}>
          <g className="zellige-piece" style={anime ? { animationDelay: p.delai } : undefined}>
            {p.type === 'croix' ? (
              <polygon points={CROIX} fill={p.fond} transform="scale(0.93)" />
            ) : (
              <>
                <polygon points={ETOILE} fill={p.fond[0]} />
                <polygon points={ETOILE_MOYENNE} fill={p.fond[1]} transform="rotate(22.5)" />
                <polygon points={COEUR} fill={p.fond[2]} />
              </>
            )}
          </g>
        </g>
      ))}
    </Box>
  );
}
