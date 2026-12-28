import { expect, it } from 'vitest';

import { ordonnerDiplomes } from './frise';

const d = (id, type, dateCommission) => ({ id, type, dateCommission });

it('met le bac en premier et le dernier diplome en bas', () => {
  const melanges = [
    d(2, 'MASTER', '2020-07-01'),
    d(1, 'BAC', '2015-07-10'),
    d(3, 'LICENCE', '2018-07-15'),
  ];
  expect(ordonnerDiplomes(melanges).map((x) => x.type))
    .toEqual(['BAC', 'LICENCE', 'MASTER']);
});

it('renvoie les diplomes sans date a la fin', () => {
  const avecTrou = [d(1, 'LICENCE', null), d(2, 'BAC', '2015-07-10')];
  expect(ordonnerDiplomes(avecTrou).map((x) => x.type)).toEqual(['BAC', 'LICENCE']);
});

it('ne modifie pas le tableau recu', () => {
  const liste = [d(1, 'MASTER', '2020-07-01'), d(2, 'BAC', '2015-07-10')];
  const copie = [...liste];
  ordonnerDiplomes(liste);
  expect(liste).toEqual(copie);
});

it('supporte une liste vide ou absente', () => {
  expect(ordonnerDiplomes([])).toEqual([]);
  expect(ordonnerDiplomes(undefined)).toEqual([]);
});
