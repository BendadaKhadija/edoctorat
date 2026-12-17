import { describe, expect, it } from 'vitest';

import { convocationsDepuisSelection } from './notificationsModel.js';

describe('modèle des notifications professeur', () => {
  it('n’affiche que les convocations marquées comme créées par l’API', () => {
    const lignes = convocationsDepuisSelection({
      candidats: [
        {
          candidatId: 21,
          prenom: 'Nora',
          nom: 'Benda',
          cne: 'CNE21',
          notificationCreee: true,
          notificationEtat: 'CREEE',
          notificationDate: '2026-12-02T10:15:00',
        },
        {
          candidatId: 22,
          prenom: 'Sara',
          nom: 'Alaoui',
          notificationCreee: false,
        },
      ],
    }, {
      id: 9,
      dateCommission: '2026-12-01',
    }, {
      id: 8,
      titre: 'Sujet doctoral',
    });

    expect(lignes).toHaveLength(1);
    expect(lignes[0]).toMatchObject({
      id: '9-8-21',
      candidat: 'Nora Benda',
      cne: 'CNE21',
      sujet: 'Sujet doctoral',
      dateCreation: new Date('2026-12-02T10:15:00').toLocaleString('fr-FR'),
      etat: 'CREEE',
    });
  });
});
