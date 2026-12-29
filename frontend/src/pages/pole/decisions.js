// Libelles des decisions enregistrees par l'espace professeur (LP, LA, AUCUN, REJETE, ABSENT).
const LIBELLES = {
  LP: 'Liste principale',
  LA: "Liste d'attente",
  AUCUN: 'Non retenu',
  REJETE: 'Rejete (dossier)',
  ABSENT: "Absent a l'entretien",
};

export const libelleDecision = (decision) => (decision ? LIBELLES[decision] ?? decision : '—');
