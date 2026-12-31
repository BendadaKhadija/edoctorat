import { expect, it } from 'vitest';

import { alertesLabo, alertesProfesseur, commissionsAVenir } from './alertes';

const maintenant = new Date(2026, 11, 31, 18);
const commissions = [
  { id: 1, dateCommission: '2026-12-15', heure: '09:30:00' },
  { id: 2, dateCommission: '2027-01-20', heure: '10:00:00', lieu: 'Amphi B' },
  { id: 3, dateCommission: '2026-12-31', heure: '08:00:00' },
  { id: 4, dateCommission: '2027-02-10', heure: '10:00:00' },
];

it('garde les commissions du jour et des 30 prochains jours, triées', () => {
  expect(commissionsAVenir(commissions, maintenant).map((c) => c.id)).toEqual([3, 2]);
});

it('compte les évaluations sans décision et les résultats à valider', () => {
  const resultats = [{ decision: null }, { decision: 'LP', valider: false }, { decision: 'LA', valider: true }];

  expect(alertesProfesseur(resultats, [], maintenant).map((a) => a.titre)).toEqual(['1 candidat sans décision']);
  expect(alertesLabo(resultats, [], maintenant).map((a) => a.titre)).toEqual(['1 résultat à valider']);
  expect(alertesLabo([], [], maintenant)).toEqual([]);
});
