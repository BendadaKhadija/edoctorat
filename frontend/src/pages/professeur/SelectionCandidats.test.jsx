import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import SelectionCandidats from './SelectionCandidats';
import {
  enregistrerSelectionCommission,
  getSelectionCommission,
  validerSelectionCommission,
} from '../../api/professeurApi';

vi.mock('../../api/professeurApi', () => ({
  enregistrerSelectionCommission: vi.fn(),
  getSelectionCommission: vi.fn(),
  validerSelectionCommission: vi.fn(),
}));

vi.mock('../../components/DataTable', () => ({
  default: ({ chargement, lignes, messageVide, onDoubleClickRow, onRowClick }) => (
    <div>
      {chargement ? <span>Chargement des candidats</span> : (
        lignes.length
          ? lignes.map((candidat) => (
            <button
              key={candidat.id}
              type="button"
              onClick={() => onRowClick(candidat)}
              onDoubleClick={() => onDoubleClickRow(candidat)}
            >
              {candidat.nomComplet}
            </button>
          ))
          : <p>{messageVide}</p>
      )}
    </div>
  ),
}));

vi.mock('../../components/ConfirmDialog', () => ({
  default: ({ ouvert, onConfirmer }) => ouvert
    ? <button type="button" onClick={onConfirmer}>Confirmer validation</button>
    : null,
}));

const selectionInitiale = {
  verrouillee: false,
  candidats: [{
    candidatId: 21,
    cne: 'CNE21',
    nom: 'Benda',
    prenom: 'Nora',
    noteDossier: 16,
    selected: false,
    notificationCreee: false,
  }],
};

describe('Sélection persistante des candidats', () => {
  afterEach(cleanup);

  beforeEach(() => {
    vi.clearAllMocks();
    getSelectionCommission.mockResolvedValue(selectionInitiale);
    enregistrerSelectionCommission.mockResolvedValue({ verrouillee: false });
    validerSelectionCommission.mockResolvedValue({ verrouillee: true, candidats: [] });
  });

  it('persiste le double-clic dans les deux sens sans doublon', async () => {
    render(<SelectionCandidats commissionId="9" sujetId="8" />);

    const postulant = await screen.findByRole('button', { name: 'Nora Benda' });
    fireEvent.doubleClick(postulant);
    await waitFor(() => {
      expect(enregistrerSelectionCommission).toHaveBeenNthCalledWith(1, '9', '8', [21]);
    });

    getSelectionCommission.mockResolvedValue({
      ...selectionInitiale,
      candidats: selectionInitiale.candidats.map((candidat) => ({
        ...candidat,
        selected: true,
      })),
    });
    cleanup();
    render(<SelectionCandidats commissionId="9" sujetId="8" />);

    const selectionne = await screen.findByRole('button', { name: 'Nora Benda' });
    fireEvent.doubleClick(selectionne);
    await waitFor(() => {
      expect(enregistrerSelectionCommission).toHaveBeenNthCalledWith(2, '9', '8', []);
    });
  });

  it('ne permet pas de verrouiller avant le chargement de la sélection', async () => {
    let terminerChargement;
    getSelectionCommission.mockReturnValue(new Promise((resolve) => {
      terminerChargement = resolve;
    }));
    render(<SelectionCandidats commissionId="9" sujetId="8" />);

    expect(screen.getByRole('button', { name: 'Valider et créer les notifications' }).disabled)
      .toBe(true);
    terminerChargement(selectionInitiale);
    await screen.findByRole('button', { name: 'Nora Benda' });
    expect(screen.getByRole('button', { name: 'Valider et créer les notifications' }).disabled)
      .toBe(false);
  });

  it('conserve la liste locale et affiche une erreur lorsque la persistance échoue', async () => {
    enregistrerSelectionCommission.mockRejectedValueOnce({
      response: { data: { message: 'Échec de persistance' } },
    });
    render(<SelectionCandidats commissionId="9" sujetId="8" />);

    fireEvent.doubleClick(await screen.findByRole('button', { name: 'Nora Benda' }));

    expect(await screen.findByText('Échec de persistance')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Nora Benda' })).toBeTruthy();
  });

  it('n’autorise aucun déplacement après le verrouillage serveur', async () => {
    getSelectionCommission.mockResolvedValue({
      ...selectionInitiale,
      verrouillee: true,
    });
    render(<SelectionCandidats commissionId="9" sujetId="8" />);

    fireEvent.doubleClick(await screen.findByRole('button', { name: 'Nora Benda' }));

    expect(enregistrerSelectionCommission).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Valider et créer les notifications' }).disabled)
      .toBe(true);
  });

  it('autorise la validation d’une sélection vide après chargement', async () => {
    getSelectionCommission.mockResolvedValue({ verrouillee: false, candidats: [] });
    render(<SelectionCandidats commissionId="9" sujetId="8" />);

    const valider = await screen.findByRole('button', {
      name: 'Valider et créer les notifications',
    });
    fireEvent.click(valider);
    fireEvent.click(screen.getByRole('button', { name: 'Confirmer validation' }));

    await waitFor(() => {
      expect(validerSelectionCommission).toHaveBeenCalledWith('9', '8');
    });
  });
});
