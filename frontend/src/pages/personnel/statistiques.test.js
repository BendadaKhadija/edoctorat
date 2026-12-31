import { describe, expect, it } from 'vitest';

import { anneeUniversitaire, classer, compterPar, etatPeriode, semainesDuMois } from './statistiques';

describe('statistiques', () => {
  it('rattache janvier à l’année universitaire commencée en septembre', () => {
    expect(['2024-12-30', '2025-01-05', '2025-09-01'].map(anneeUniversitaire)).toEqual(['2024-2025', '2024-2025', '2025-2026']);
  });

  it('compte, classe et regroupe le reste sans rien perdre', () => {
    const donnees = compterPar(['a', 'b', 'b', 'c', 'c', 'c', 'd', null], (x) => x);
    expect(classer(donnees, 3)).toEqual([
      { libelle: 'c', nombre: 3 }, { libelle: 'b', nombre: 2 }, { libelle: 'Autres (2)', nombre: 2 },
    ]);
  });

  it('situe une période, premier et dernier jours compris', () => {
    const periode = { dateDebut: '2027-01-10', dateFin: '2027-01-20' };
    expect(etatPeriode(periode, new Date(2027, 0, 8))).toMatchObject({ etat: 'a_venir', jours: 2 });
    expect(etatPeriode(periode, new Date(2027, 0, 15, 18))).toEqual({ etat: 'ouverte', avancement: 0.5, jours: 5 });
    expect(etatPeriode(periode, new Date(2027, 0, 20))).toMatchObject({ etat: 'ouverte', jours: 0 });
    expect(etatPeriode(periode, new Date(2027, 0, 21)).etat).toBe('terminee');
  });

  it('découpe un mois en semaines commençant le lundi', () => {
    const semaines = semainesDuMois(2027, 1); // 1er février 2027 : un lundi
    expect(semaines).toHaveLength(4);
    expect(semaines[0][0]).toBe('2027-02-01');
    expect(semainesDuMois(2027, 0)[0]).toContain('2026-12-31');
  });
});
