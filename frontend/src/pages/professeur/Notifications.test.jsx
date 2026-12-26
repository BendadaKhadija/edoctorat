import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import Notifications from './Notifications';
import { getCommissionsProfesseur, getSelectionCommission } from '../../api/professeurApi';

vi.mock('../../api/professeurApi', () => ({
  getCommissionsProfesseur: vi.fn(),
  getSelectionCommission: vi.fn(),
}));

describe('convocations professeur', () => {
  afterEach(cleanup);

  beforeEach(() => {
    vi.clearAllMocks();
    getCommissionsProfesseur.mockResolvedValue({
      count: 1,
      results: [{
        id: 9,
        dateCommission: '2026-12-01',
        heure: '09:00',
        lieu: 'Fès',
        sujets: [{ id: 8, titre: 'Sujet doctoral' }],
      }],
    });
    getSelectionCommission.mockResolvedValue({
      candidats: [
        {
          candidatId: 21,
          cne: 'CNE21',
          prenom: 'Nora',
          nom: 'Benda',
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
    });
  });

  it('affiche les convocations confirmées par l’API sans les présenter comme des emails', async () => {
    render(<Notifications />);

    expect(await screen.findByText('Nora Benda')).toBeTruthy();
    expect(screen.getByText('Sujet doctoral')).toBeTruthy();
    expect(screen.getByText('CREEE · application')).toBeTruthy();
    expect(screen.getByText(new Date('2026-12-02T10:15:00').toLocaleString('fr-FR')))
      .toBeTruthy();
    expect(screen.queryByText('Sara Alaoui')).toBeNull();
    expect(screen.getByText(/Aucun email n’est envoyé/)).toBeTruthy();
    expect(getSelectionCommission).toHaveBeenCalledWith(
      9,
      8,
      expect.any(AbortSignal)
    );
  });
});
