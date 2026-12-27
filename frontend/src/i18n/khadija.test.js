import { expect, it } from 'vitest';

import { textesP2 } from './khadija';

const PLURIEL = /_(zero|one|two|few|many|other)$/;
const cles = (objet, debut = '') => Object.entries(objet).flatMap(([cle, valeur]) =>
  (typeof valeur === 'object' ? cles(valeur, `${debut}${cle}.`) : [`${debut}${cle}`.replace(PLURIEL, '')]));

it("chaque texte existe en francais et en arabe", () => {
  expect([...new Set(cles(textesP2.ar))].sort()).toEqual([...new Set(cles(textesP2.fr))].sort());
});
