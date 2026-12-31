import { expect, it } from 'vitest';

import { etapesSujet } from './etapesSujet';

const faites = (donnees) => etapesSujet(donnees).map((e) => e.faite);

it('suit un sujet de la proposition à l’inscription', () => {
  expect(faites({ sujet: { publier: false }, candidatures: [], commissions: [] })).toEqual([false, false, false, false, false]);
  const candidatures = [{ resultat: { decision: 'LP' } }, { resultat: { decision: null } }];
  const commissions = [{ dateCommission: '2026-12-01' }, { dateCommission: '2027-01-12' }];
  const enCours = { sujet: { publier: true }, candidatures, commissions, inscription: { valider: false } };
  expect(faites(enCours)).toEqual([true, true, true, false, false]);
  expect(etapesSujet(enCours)[2].detail).toBe('12/01/2027');
  expect(faites({ ...enCours, candidatures: candidatures.slice(0, 1), inscription: { valider: true } })).toEqual([true, true, true, true, true]);
});
