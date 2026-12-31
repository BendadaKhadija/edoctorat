import { expect, it } from 'vitest';

import { cellule, versCsv } from './exportCsv';

it('protège les séparateurs, les guillemets et les formules', () => {
  expect(cellule('a;"b"')).toBe('"a;""b"""');
  expect(cellule('=HYPERLINK(1)')).toBe("'=HYPERLINK(1)");
  expect(cellule(-3)).toBe('-3');
  expect(cellule(null)).toBe('');
});

it('écrit les titres puis les lignes', () => {
  expect(versCsv([{ n: 'Alami' }], [['Nom', (l) => l.n], ['Note', () => 12]])).toBe('\uFEFFNom;Note\r\nAlami;12');
});
