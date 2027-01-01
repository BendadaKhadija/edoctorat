import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { COULEURS as C } from '../../theme';
import './hublots.css';

/** Un hublot avec un texte court au centre (nombre, initiales...). */
export default function Hublot({ taille = 64, fond = 'primary.main', couleur = 'white', children }) {
  return (
    <Box className="hb-hublot" sx={{ width: taille, height: taille, bgcolor: fond, color: couleur, fontSize: taille * 0.28 }}>
      {children}
    </Box>
  );
}

/** Etat d'un dossier. Validé : hublot plein et coche. Incomplet : a moitie plein. A controler : vide. */
export function HublotEtat({ etat, taille = 40 }) {
  return (
    <Box component="svg" viewBox="-50 -50 100 100" aria-hidden="true" sx={{ width: taille, height: taille, display: 'block', flexShrink: 0 }}>
      <circle r="42" fill={etat === 'VALIDE' ? C.cobalt : 'white'} stroke={etat === 'A_CONTROLER' ? '#93A2B1' : C.cobalt} strokeWidth="9" />
      {etat === 'VALIDE' && <path d="M-18 1 L-5 14 L19 -13" fill="none" stroke="white" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />}
      {etat === 'INCOMPLET' && <path d="M-42 0 A42 42 0 0 0 42 0 Z" fill={C.cobalt} />}
    </Box>
  );
}

/** Point du cercle pour une part donnee (0 en haut, sens des aiguilles). */
const point = (part) => {
  const angle = part * 2 * Math.PI - Math.PI / 2;
  return `${(70 * Math.cos(angle)).toFixed(2)} ${(70 * Math.sin(angle)).toFixed(2)}`;
};

/** Hublot qui se complete part par part : valeur pieces sur total. */
export function HublotProgression({ valeur, total, taille = 150 }) {
  const { t } = useTranslation();
  const id = useId();
  return (
    <Box role="img" aria-label={t('scolarite.dossier.pieces_nombre', { valeur, total })} sx={{ position: 'relative', width: taille, height: taille, flexShrink: 0 }}>
      <Box component="svg" viewBox="-50 -50 100 100" sx={{ width: '100%', height: '100%' }}>
        <clipPath id={id}><circle r="48" /></clipPath>
        <g clipPath={`url(#${id})`}>
          {Array.from({ length: total }, (_, i) => (
            <path key={i} d={`M0 0 L${point(i / total)} A70 70 0 0 1 ${point((i + 1) / total)} Z`}
              fill={i < valeur ? (valeur === total ? C.vert : C.cobalt) : '#DCE4F0'}
              stroke="white" strokeWidth="2.5" style={{ transition: 'fill 0.25s' }} />
          ))}
        </g>
        <circle r="26" fill="white" />
      </Box>
      <Typography aria-hidden="true" sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: taille * 0.14 }}>
        {valeur}/{total}
      </Typography>
    </Box>
  );
}
