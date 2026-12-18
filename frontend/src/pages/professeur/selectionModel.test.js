import { describe, expect, it } from 'vitest';

import {
  ajouterCandidat,
  candidatsDepuisSelection,
  retirerCandidat,
} from './selectionModel.js';

describe('modèle de sélection professeur', () => {
  it('utilise les candidats et états renvoyés par le backend', () => {
    expect(candidatsDepuisSelection({
      candidats: [
        {
          candidatId: 12,
          cne: 'CNE12',
          nom: 'Benda',
          prenom: 'Nora',
          noteDossier: 16,
          selected: true,
          notificationCreee: true,
        },
        {
          candidatId: 13,
          cne: 'CNE13',
          nom: 'Alaoui',
          prenom: 'Sara',
          noteDossier: null,
          selected: false,
          notificationCreee: false,
        },
      ],
    })).toEqual([
      {
        id: 12,
        candidatId: 12,
        cne: 'CNE12',
        nomComplet: 'Nora Benda',
        noteDossier: 16,
        notificationCreee: true,
      },
      {
        id: 13,
        candidatId: 13,
        cne: 'CNE13',
        nomComplet: 'Sara Alaoui',
        noteDossier: null,
        notificationCreee: false,
      },
    ]);
  });

  it('rend l’ajout idempotent et retire un candidat', () => {
    const uneFois = ajouterCandidat([], 12);
    expect(ajouterCandidat(uneFois, 12)).toEqual([12]);
    expect(retirerCandidat(uneFois, 12)).toEqual([]);
  });
});
