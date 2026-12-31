/** Libellé et couleur de chaque décision. */
export const DECISIONS = {
  LP: ['Liste principale', 'success'],
  LA: ["Liste d'attente", 'info'],
  AUCUN: ['Non retenu', 'default'],
  REJETE: ['Dossier rejeté', 'error'],
  ABSENT: ['Absent', 'warning'],
};

export const libelleStatut = (decision) => (decision ? DECISIONS[decision]?.[0] ?? decision : 'En attente');
