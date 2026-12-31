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

/**
 * Candidatures arrivées depuis la dernière visite de la liste des candidats, une alerte par sujet.
 * vues : identifiants déjà vus (null à la toute première connexion : rien n'est signalé comme nouveau).
 */
export function alertesCandidatures(candidatures, vues, chemin) {
  if (!vues) return [];
  const dejaVues = new Set(vues);
  const parSujet = new Map();
  candidatures.filter((c) => !dejaVues.has(c.id)).forEach((c) => {
    parSujet.set(c.sujet?.titre, [...(parSujet.get(c.sujet?.titre) ?? []), c]);
  });
  return [...parSujet].map(([sujet, nouvelles]) => ({
    id: `candidatures-${nouvelles.map((c) => c.id).join('-')}`,
    titre: nouvelles.length === 1
      ? `Nouvelle candidature : ${[nouvelles[0].candidat?.prenom, nouvelles[0].candidat?.nom].filter(Boolean).join(' ')}`
      : `${nouvelles.length} nouvelles candidatures`,
    detail: sujet,
    chemin,
  }));
}
