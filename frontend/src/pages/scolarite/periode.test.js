import { expect, it } from 'vitest';

import resumePeriode from './periode';

const maintenant = new Date(2026, 11, 26, 18, 30);
const periode = (dateDebut, dateFin, ouverte) => ({ dateDebut, dateFin, ouverte });

it('compte les jours restants', () => {
  expect(resumePeriode(periode('2026-12-20', '2027-01-15', true), maintenant).nombre).toBe('J-20');
  expect(resumePeriode(periode('2026-12-20', '2026-12-27', true), maintenant).titre).toContain('1 jour pour');
  expect(resumePeriode(periode('2026-12-20', '2026-12-26', true), maintenant).titre).toContain('Dernier jour');
});

it('annonce une periode future, passee ou absente', () => {
  expect(resumePeriode(periode('2026-12-28', '2027-01-15', false), maintenant).titre).toContain('dans 2 jours');
  expect(resumePeriode(periode('2026-12-01', '2026-12-10', false), maintenant).nombre).toBe('Fin');
  expect(resumePeriode(null, maintenant).nombre).toBe('?');
});
