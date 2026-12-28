/** L ordre de la frise du parcours, sorti de la page pour etre testable. */

/** Du plus ancien au plus recent ; un diplome sans date part a la fin. */
export function ordonnerDiplomes(diplomes) {
  return (diplomes ?? []).slice().sort((a, b) => {
    if (!a.dateCommission && !b.dateCommission) return 0;
    if (!a.dateCommission) return 1;
    if (!b.dateCommission) return -1;
    return a.dateCommission.localeCompare(b.dateCommission);
  });
}
