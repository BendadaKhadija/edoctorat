const JOUR = 24 * 60 * 60 * 1000;

const pluriel = (nombre, mot) => `${nombre} ${mot}${nombre > 1 ? 's' : ''}`;

/** Commissions d'aujourd'hui et des 30 prochains jours, de la plus proche à la plus lointaine. */
export function commissionsAVenir(commissions, maintenant = new Date(), jours = 30) {
  const debut = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate());
  return commissions
    .filter(({ dateCommission }) => {
      const date = new Date(`${dateCommission}T00:00:00`);
      return date >= debut && date - debut <= jours * JOUR;
    })
    .sort((a, b) => `${a.dateCommission}${a.heure}`.localeCompare(`${b.dateCommission}${b.heure}`));
}

export const dateCourte = (date) => (date ? date.split('-').reverse().join('/') : '—');

const alerteCommission = (chemin) => (commission) => ({
  id: `commission-${commission.id}`,
  titre: `Commission le ${dateCourte(commission.dateCommission)} à ${commission.heure?.slice(0, 5) ?? '—'}`,
  detail: commission.lieu,
  chemin: chemin(commission),
});

/** Ce que le professeur doit faire : candidats sans décision, commissions proches. */
export function alertesProfesseur(evaluations, commissions, maintenant) {
  const aEvaluer = evaluations.filter((e) => !e.decision && !e.valider).length;
  return [
    ...(aEvaluer ? [{
      id: 'evaluations',
      titre: `${pluriel(aEvaluer, 'candidat')} sans décision`,
      detail: 'Évaluation des candidats',
      chemin: '/professeur/evaluations',
    }] : []),
    ...commissionsAVenir(commissions, maintenant).map(alerteCommission((c) => `/professeur/commissions/${c.id}`)),
  ];
}

/** Ce que le directeur doit faire : résultats décidés mais pas encore validés, commissions proches. */
export function alertesLabo(resultats, commissions, maintenant) {
  const aValider = resultats.filter((r) => r.decision && !r.valider).length;
  return [
    ...(aValider ? [{
      id: 'resultats',
      titre: `${pluriel(aValider, 'résultat')} à valider`,
      detail: 'Résultats du laboratoire',
      chemin: '/directeur-labo/resultats',
    }] : []),
    ...commissionsAVenir(commissions, maintenant).map(alerteCommission(() => '/directeur-labo/commissions')),
  ];
}
