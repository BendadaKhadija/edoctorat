export function convocationsDepuisSelection(selection, commission, sujet) {
  return (selection?.candidats ?? [])
    .filter((candidat) => Boolean(candidat.notificationCreee))
    .map((candidat) => ({
      id: `${commission.id}-${sujet.id}-${candidat.candidatId}`,
      commission: [
        `Commission ${commission.id}`,
        commission.dateCommission
          ? new Date(`${commission.dateCommission}T00:00:00`).toLocaleDateString('fr-FR')
          : null,
        commission.heure || null,
        commission.lieu || null,
      ].filter(Boolean).join(' · '),
      sujet: sujet.titre || '—',
      candidat: [candidat.prenom, candidat.nom].filter(Boolean).join(' ') || '—',
      cne: candidat.cne || '—',
      dateCreation: candidat.notificationDate
        ? new Date(candidat.notificationDate).toLocaleString('fr-FR')
        : 'Non disponible',
      etat: candidat.notificationEtat || 'État non renseigné',
    }));
}
