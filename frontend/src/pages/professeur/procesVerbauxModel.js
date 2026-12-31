/**
 * Une ligne de PV par sujet de chaque commission du professeur, puis ses propres sujets
 * qui ne passent dans aucune de ses commissions (PV de toutes les commissions du sujet).
 */
export function lignesPv(commissions, sujets) {
  const lignes = commissions.flatMap((commission) => (commission.sujets || []).map((sujet) => ({
    id: `${commission.id}-${sujet.id}`,
    sujetId: sujet.id,
    commissionId: commission.id,
    titre: sujet.titre,
    commission: [
      commission.dateCommission?.split('-').reverse().join('/'),
      commission.heure?.slice(0, 5),
      commission.lieu,
    ].filter(Boolean).join(' · '),
  })));
  const dejaPresents = new Set(lignes.map((ligne) => ligne.sujetId));
  return [
    ...lignes,
    ...sujets.filter((sujet) => !dejaPresents.has(sujet.id)).map((sujet) => ({
      id: `sujet-${sujet.id}`,
      sujetId: sujet.id,
      commissionId: null,
      titre: sujet.titre,
      commission: 'Toutes les commissions du sujet',
    })),
  ];
}
