// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import TableauDeBord from './TableauDeBord';
import { getMesCandidatures, getMesNotifications, getMonParcours } from '../../api/candidatApi';
import { getCalendrier } from '../../api/publicApi';

vi.mock('../../api/candidatApi', () => ({
  getMesCandidatures: vi.fn(),
  getMesNotifications: vi.fn(),
  getMonParcours: vi.fn(),
}));
vi.mock('../../api/publicApi', () => ({ getCalendrier: vi.fn() }));

const afficher = () => render(<MemoryRouter><TableauDeBord /></MemoryRouter>);

describe('tableau de bord du candidat', () => {
  afterEach(cleanup);

  beforeEach(() => {
    vi.clearAllMocks();
    getMesCandidatures.mockResolvedValue([
      { id: 4, sujet: { id: 1, titre: 'Couches minces', professeur: { nom: 'Bennis', prenom: 'Meryem' } } },
      { id: 5, sujet: { id: 7, titre: 'Nanocomposites', professeur: { nom: 'Douma', prenom: 'Chaymae' } } },
    ]);
    getMesNotifications.mockResolvedValue([
      { id: 1, type: 'CONVOCATION' },
      { id: 2, type: 'RESULTAT' },
      { id: 3, type: 'RESULTAT' },
    ]);
    getMonParcours.mockResolvedValue([{ id: 3, type: 'LICENCE' }]);
    getCalendrier.mockResolvedValue([
      { id: 2, action: 'Candidature aux sujets', dateDebut: '2026-12-01', dateFin: '2099-01-31', pour: 'candidat' },
      { id: 3, action: 'Entretiens des commissions', dateDebut: '2027-02-01', dateFin: '2027-02-28', pour: 'professeur' },
    ]);
  });

  it('compte les candidatures sur le maximum de trois', async () => {
    afficher();
    expect(await screen.findByText('2/3')).toBeTruthy();
  });

  it('ne compte que les notifications de resultat', async () => {
    afficher();
    await screen.findByText('2/3');
    // 2 resultats sur 3 notifications : la convocation n en est pas un.
    expect(screen.getAllByText('2').length).toBeGreaterThan(0);
  });

  it('affiche les sujets auxquels j ai postule', async () => {
    afficher();
    expect(await screen.findByText('Couches minces')).toBeTruthy();
    expect(screen.getByText('Nanocomposites')).toBeTruthy();
  });

  it('montre les echeances du candidat et cache celles des professeurs', async () => {
    afficher();
    expect(await screen.findByText('Candidature aux sujets')).toBeTruthy();
    expect(screen.queryByText('Entretiens des commissions')).toBeNull();
  });

  it('dit quand on n a postule a rien', async () => {
    getMesCandidatures.mockResolvedValue([]);
    afficher();
    expect(await screen.findByText(/aucun sujet/i)).toBeTruthy();
  });

  it('affiche le message du backend quand un appel echoue', async () => {
    getMesCandidatures.mockRejectedValue({ response: { data: { message: 'Pas un candidat' } } });
    afficher();
    expect(await screen.findByText(/Pas un candidat/)).toBeTruthy();
  });
});
