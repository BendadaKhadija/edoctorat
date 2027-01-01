import { ICONES } from './icones';
import './hublots.css';

const DIRECTION = ['fleche', 'retour']; // a retourner en arabe

/** Icone au trait : elle se dessine a l'affichage. Decorative, donc cachee aux lecteurs d'ecran. */
export function Icone({ nom }) {
  return (
    <svg className={`hb-i${DIRECTION.includes(nom) ? ' hb-i-direction' : ''}`} viewBox="0 0 24 24" aria-hidden="true">
      <path pathLength="1" d={ICONES[nom]} />
    </svg>
  );
}

/** Icone dans un hublot (un rond plein). taille en pixels. */
export function Rond({ nom, taille = 60, className = '' }) {
  return (
    <span className={`hb-rond ${className}`} style={{ '--t': `${taille}px` }}>
      <Icone nom={nom} />
    </span>
  );
}

/** Petits hublots pleins poses sur la facade : [x %, y %, taille px, bleu ?]. */
export function Points({ liste }) {
  return liste.map(([x, y, taille, bleu], n) => (
    <span key={`${x}-${y}`} aria-hidden="true" className={`hb-point${bleu ? ' hb-bleu' : ''}`}
      style={{ '--l': `${x}%`, '--h': `${y}%`, '--t': `${taille}px`, '--d': `${0.5 + n * 0.12}s` }} />
  ));
}
