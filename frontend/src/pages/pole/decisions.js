// Libelles des decisions enregistrees par l'espace professeur (LP, LA, AUCUN).
const LIBELLES = {
  LP: 'Liste principale',
  LA: "Liste d'attente",
  AUCUN: 'Non retenu',
};

export const libelleDecision = (decision) => (decision ? LIBELLES[decision] ?? decision : '—');
