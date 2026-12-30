import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import ResultatsLabo from './ResultatsLabo';
import { getResultatsLabo, validerResultatLabo } from '../../api/laboApi';

vi.mock('../../api/laboApi', () => ({
  getResultatsLabo: vi.fn(),
  validerResultatLabo: vi.fn(),
}));
vi.mock('../../components/DataTable', () => ({
  default: ({ colonnes, lignes }) => lignes.map((ligne) => (
    <div key={ligne.id}>{colonnes.find((colonne) => colonne.cle === 'valider').rendu(ligne)}</div>
  )),
}));

const nora = { id: 1, candidat: { nom: 'Benda', prenom: 'Nora' }, decision: 'LP', valider: false };

describe('Résultats du laboratoire', () => {
  afterEach(cleanup);

  beforeEach(() => {
    vi.clearAllMocks();
    getResultatsLabo.mockResolvedValue({
      count: 2,
      results: [nora, { id: 2, candidat: { nom: 'Alami', prenom: 'Omar' }, decision: null, valider: false }],
    });
    validerResultatLabo.mockResolvedValue({ ...nora, valider: true });
  });

  it('valide un résultat après confirmation seulement', async () => {
    render(<ResultatsLabo />);
    fireEvent.click(await screen.findByRole('button', { name: 'Valider le résultat de Nora Benda' }));
    expect(validerResultatLabo).not.toHaveBeenCalled();
    fireEvent.click(await screen.findByRole('button', { name: 'Valider définitivement' }));

    await waitFor(() => expect(validerResultatLabo).toHaveBeenCalledWith(1));
    expect(await screen.findByText('Validé')).toBeTruthy();
  });

  it('ne propose pas la validation sans décision', async () => {
    render(<ResultatsLabo />);
    expect(await screen.findByText('Décision en attente')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Valider le résultat de Omar Alami' })).toBeNull();
  });
});
