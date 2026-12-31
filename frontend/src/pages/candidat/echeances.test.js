// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';

import i18n from '../../i18n';
import { cleDelai, etapesDuCandidat, etatEtape, joursAAfficher, joursEntre } from './echeances';

const JOUR = '2026-12-28';
const etape = (dateDebut, dateFin, pour = 'candidat', action = 'Candidature aux sujets') =>
  ({ id: `${action}-${dateDebut}`, action, dateDebut, dateFin, pour });

describe('etat d une etape', () => {
  it('en cours quand le jour est dans l intervalle, bornes comprises', () => {
    expect(etatEtape(etape('2026-12-01', '2027-01-31'), JOUR)).toBe('en_cours');
    expect(etatEtape(etape(JOUR, '2027-01-31'), JOUR)).toBe('en_cours');   // premier jour
    expect(etatEtape(etape('2026-12-01', JOUR), JOUR)).toBe('en_cours');   // dernier jour
  });

  it('a venir avant, terminee apres', () => {
    expect(etatEtape(etape('2027-03-01', '2027-03-10'), JOUR)).toBe('a_venir');
    expect(etatEtape(etape('2026-11-01', '2026-11-30'), JOUR)).toBe('termine');
  });
});

describe('jours', () => {
  it('compte les jours entiers', () => {
    expect(joursEntre('2026-12-28', '2027-01-31')).toBe(34);
    expect(joursEntre('2026-12-28', '2026-12-29')).toBe(1);
    expect(joursEntre('2026-12-28', '2026-12-28')).toBe(0);
  });

  it('franchit le changement d heure sans perdre un jour', () => {
    // Le 29 mars 2027 l heure d ete decale la journee de 23 h : Math.round rattrape.
    expect(joursEntre('2027-03-27', '2027-03-30')).toBe(3);
  });

  it('compte jusqu a la fin si en cours, jusqu au debut si a venir, rien si termine', () => {
    expect(joursAAfficher(etape('2026-12-01', '2027-01-31'), JOUR)).toBe(34);
    expect(joursAAfficher(etape('2027-03-01', '2027-03-10'), JOUR)).toBe(63);
    expect(joursAAfficher(etape('2026-11-01', '2026-11-30'), JOUR)).toBeNull();
  });
});

describe('cle de traduction du delai', () => {
  it('passe au singulier a un jour', () => {
    expect(cleDelai('en_cours', 5)).toBe('candidat.tableau.jours_restants');
    expect(cleDelai('en_cours', 1)).toBe('candidat.tableau.jours_restants_un');
    expect(cleDelai('a_venir', 1)).toBe('candidat.tableau.jours_avant_un');
  });

  it('les quatre cles existent en francais et en arabe', () => {
    for (const etat of ['en_cours', 'a_venir']) {
      for (const jours of [1, 5]) {
        const cle = cleDelai(etat, jours);
        expect(i18n.getFixedT('fr')(cle, { n: jours })).not.toBe(cle);
        expect(i18n.getFixedT('ar')(cle, { n: jours })).not.toBe(cle);
      }
    }
  });
});

describe('liste des echeances du candidat', () => {
  const toutes = [
    etape('2027-03-01', '2027-03-10'),                            // a venir
    etape('2027-02-01', '2027-02-28', 'professeur', 'Entretiens'), // pas pour moi
    etape('2026-11-01', '2026-11-30'),                            // terminee
    etape('2026-12-01', '2027-01-31'),                            // en cours
  ];

  it('ecarte les etapes des professeurs', () => {
    expect(etapesDuCandidat(toutes, JOUR).every((e) => e.pour === 'candidat')).toBe(true);
    expect(etapesDuCandidat(toutes, JOUR)).toHaveLength(3);
  });

  it('place en cours, puis a venir, puis terminees', () => {
    expect(etapesDuCandidat(toutes, JOUR).map((e) => etatEtape(e, JOUR)))
      .toEqual(['en_cours', 'a_venir', 'termine']);
  });

  it('ne modifie pas le tableau recu et supporte une liste vide', () => {
    const copie = [...toutes];
    etapesDuCandidat(toutes, JOUR);
    expect(toutes).toEqual(copie);
    expect(etapesDuCandidat([], JOUR)).toEqual([]);
    expect(etapesDuCandidat(undefined, JOUR)).toEqual([]);
  });
});
