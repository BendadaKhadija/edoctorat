import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';

import CandidatsCommission from './CandidatsCommission';
import { getEvaluationsProfesseur, modifierEvaluationProfesseur } from '../../api/professeurApi';

vi.mock('../../api/professeurApi', () => ({
  getEvaluationsProfesseur: vi.fn(),
  getPvSujet: vi.fn(),
  modifierEvaluationProfesseur: vi.fn(),
}));

afterEach(cleanup);

it('verrouille une décision validée par le directeur du laboratoire', async () => {
  getEvaluationsProfesseur.mockResolvedValue({
    count: 1,
    results: [{ id: 12, candidat: { id: 21, nom: 'Benda', prenom: 'Nora' }, decision: 'LP', valider: true }],
  });
  render(<MemoryRouter><CandidatsCommission /></MemoryRouter>);

  await screen.findByText('Saisie autorisée');
  fireEvent.mouseDown(screen.getByRole('combobox', { name: /Candidat à évaluer/ }));
  fireEvent.click(await screen.findByRole('option', { name: 'Nora Benda' }));

  expect(screen.getByText(/validée par le directeur du laboratoire et ne peut plus/)).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Enregistrer l’évaluation' }).disabled).toBe(true);
});

it('envoie ABSENT sans notes d’entretien', async () => {
  const evaluation = {
    id: 12,
    candidat: { id: 21, nom: 'Benda', prenom: 'Nora' },
    noteDossier: 14,
    noteEntretien: 12,
    langueEntretien: 'Français',
    decision: null,
    valider: false,
  };
  getEvaluationsProfesseur.mockResolvedValue({ count: 1, results: [evaluation] });
  modifierEvaluationProfesseur.mockResolvedValue({ ...evaluation, decision: 'ABSENT' });
  render(<MemoryRouter><CandidatsCommission /></MemoryRouter>);

  await screen.findByText('Saisie autorisée');
  fireEvent.mouseDown(screen.getByRole('combobox', { name: /Candidat à évaluer/ }));
  fireEvent.click(await screen.findByRole('option', { name: 'Nora Benda' }));
  fireEvent.mouseDown(screen.getByRole('combobox', { name: /Décision pour le candidat/ }));
  fireEvent.click(await screen.findByRole('option', { name: /ABSENT/ }));
  expect(screen.getByLabelText('Note orale').disabled).toBe(true);
  expect(screen.queryByRole('button', { name: /Valider définitivement/ })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Enregistrer l’évaluation' }));

  await waitFor(() => expect(modifierEvaluationProfesseur).toHaveBeenCalledTimes(1));
  expect(modifierEvaluationProfesseur.mock.calls[0][1]).toMatchObject({
    noteDossier: 14, noteEntretien: null, noteEcrite: null, langueEntretien: null, decision: 'ABSENT',
  });
});
