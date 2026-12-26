export function candidatsDepuisSelection(selection) {
  return (selection?.candidats ?? []).map((candidat) => ({
    id: candidat.candidatId,
    candidatId: candidat.candidatId,
    cne: candidat.cne,
    nomComplet: [candidat.prenom, candidat.nom].filter(Boolean).join(' '),
    noteDossier: candidat.noteDossier,
    notificationCreee: Boolean(candidat.notificationCreee),
  }));
}

export function ajouterCandidat(ids, candidatId) {
  return ids.includes(candidatId) ? ids : [...ids, candidatId];
}

export function retirerCandidat(ids, candidatId) {
  return ids.filter((id) => id !== candidatId);
}
