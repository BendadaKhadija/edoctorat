import Chip from '@mui/material/Chip';

import { DECISIONS, libelleStatut } from './statuts';

/** Statut d'une candidature ou d'un résultat (LP, LA, AUCUN, REJETE, ABSENT ou rien). */
export function BadgeDecision({ decision }) {
  return (
    <Chip
      size="small"
      variant={decision ? 'filled' : 'outlined'}
      color={DECISIONS[decision]?.[1] ?? 'default'}
      label={libelleStatut(decision)}
    />
  );
}

/** Oui / non en couleur : inscription validée, sujet publié... */
export function BadgeEtat({ actif, oui, non }) {
  return <Chip size="small" color={actif ? 'success' : 'warning'} variant={actif ? 'filled' : 'outlined'} label={actif ? oui : non} />;
}
