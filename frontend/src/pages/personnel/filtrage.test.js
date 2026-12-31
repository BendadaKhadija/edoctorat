import { expect, it } from 'vitest';

import { filtrer, optionsDe } from './filtrage';

const lignes = [
  { nom: 'Hélène Alami', statut: 'LP' },
  { nom: 'Omar Berrada', statut: 'LA' },
];
const filtres = [{ cle: 'statut', valeur: (l) => l.statut }];

it('cherche sans tenir compte des accents, des majuscules ni de l’ordre des mots', () => {
  expect(filtrer(lignes, { recherche: 'ALAMI helene', texte: (l) => l.nom })).toEqual([lignes[0]]);
});

it('combine la recherche et les filtres, vide = tous', () => {
  expect(filtrer(lignes, { filtres, choix: { statut: 'LA' } })).toEqual([lignes[1]]);
  expect(filtrer(lignes, { recherche: 'alami', texte: (l) => l.nom, filtres, choix: { statut: 'LA' } })).toEqual([]);
  expect(filtrer(lignes, { filtres, choix: { statut: '' } })).toHaveLength(2);
});

it('propose les valeurs présentes, triées et sans doublon', () => {
  expect(optionsDe([...lignes, lignes[0], {}], (l) => l.statut)).toEqual(['LA', 'LP']);
});
