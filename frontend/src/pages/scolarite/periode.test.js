// @vitest-environment jsdom
import { expect, it } from 'vitest';

import i18n from '../../i18n';
import resumePeriode from './periode';
import { traduireRemarque } from './remarque';

const maintenant = new Date(2026, 11, 26, 18, 30);
const resume = (langue, dateDebut, dateFin, ouverte) =>
  resumePeriode(dateDebut && { dateDebut, dateFin, ouverte }, i18n.getFixedT(langue), langue, maintenant);

it('compte les jours restants', () => {
  expect(resume('fr', '2026-12-20', '2027-01-15', true).nombre).toBe('J-20');
  expect(resume('fr', '2026-12-20', '2026-12-27', true).titre).toContain('1 jour pour');
  expect(resume('fr', '2026-12-20', '2026-12-26', true).titre).toContain('Dernier jour');
});

it('annonce une periode future, passee ou absente', () => {
  expect(resume('fr', '2026-12-28', '2027-01-15', false).titre).toContain('dans 2 jours');
  expect(resume('fr', '2026-12-01', '2026-12-10', false).nombre).toBe('Fin');
  expect(resume('fr').nombre).toBe('?');
});

it("accorde les jours en arabe : un, deux, 3 a 10, 11 et plus", () => {
  const titre = (fin) => resume('ar', '2026-12-20', fin, true).titre;
  expect(titre('2026-12-27')).toContain('يوم واحد');
  expect(titre('2026-12-28')).toContain('يومان');
  expect(titre('2026-12-31')).toContain('5 أيام');
  expect(titre('2027-01-15')).toContain('20 يوما');
});

it('traduit les pieces manquantes mais garde la note libre', () => {
  const t = i18n.getFixedT('ar');
  expect(traduireRemarque('Manque : Curriculum vitae, Relevés de notes. revient lundi', t))
    .toBe('ينقص : السيرة الذاتية, كشوف النقط. revient lundi');
  expect(traduireRemarque('note simple', t)).toBe('note simple');
  expect(traduireRemarque(null, t)).toBe('');
});
