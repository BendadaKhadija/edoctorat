import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { COULEURS as C } from '../../theme';
import { etoile } from './geometrie';

const POINTS = etoile(48);

/** Point du cercle pour une part donnee (0 en haut, sens des aiguilles). */
const point = (part) => {
  const angle = part * 2 * Math.PI - Math.PI / 2;
  return `${(70 * Math.cos(angle)).toFixed(2)} ${(70 * Math.sin(angle)).toFixed(2)}`;
};

/** Etoile qui se complete morceau par morceau : valeur pieces sur total. */
export default function EtoileProgression({ valeur, total, taille = 150 }) {
  const { t } = useTranslation();
  const id = useId();
  const complet = valeur === total;
  return (
    <Box role="img" aria-label={t('scolarite.dossier.pieces_nombre', { valeur, total })} sx={{ position: 'relative', width: taille, height: taille, flexShrink: 0 }}>
      <Box component="svg" viewBox="-50 -50 100 100" sx={{ width: '100%', height: '100%' }}>
        <clipPath id={id}><polygon points={POINTS} /></clipPath>
        <g clipPath={`url(#${id})`}>
          {Array.from({ length: total }, (_, i) => (
            <path
              key={i}
              d={`M0 0 L${point(i / total)} A70 70 0 0 1 ${point((i + 1) / total)} Z`}
              fill={i < valeur ? (complet ? C.vert : C.cobalt) : '#DCE4F0'}
              stroke="white"
              strokeWidth="2.5"
              style={{ transition: 'fill 0.25s' }}
            />
          ))}
        </g>
        <circle r="19" fill="white" />
      </Box>
      <Typography aria-hidden="true" sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: taille * 0.12 }}>
        {valeur}/{total}
      </Typography>
    </Box>
  );
}
