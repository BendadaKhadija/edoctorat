import { expect, it } from 'vitest';

import { lignesPv } from './procesVerbauxModel';

it('liste les sujets des commissions puis les autres sujets du professeur, sans doublon', () => {
  const lignes = lignesPv(
    [{ id: 9, dateCommission: '2027-02-10', heure: '10:00:00', lieu: 'Amphi B', sujets: [{ id: 1, titre: 'A' }] }],
    [{ id: 1, titre: 'A' }, { id: 2, titre: 'B' }]
  );

  expect(lignes.map((l) => [l.sujetId, l.commissionId])).toEqual([[1, 9], [2, null]]);
  expect(lignes[0].commission).toBe('10/02/2027 · 10:00 · Amphi B');
});
