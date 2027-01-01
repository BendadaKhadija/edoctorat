import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import SujetsLabo from './SujetsLabo';
import { getProfesseursLabo, getSujetsLabo, modifierSujetLabo } from '../../api/laboApi';
import { getFormationsDoctorales } from '../../api/professeurApi';

// Les menus déroulants MUI sont lents à ouvrir dans jsdom
vi.setConfig({ testTimeout: 20000 });

vi.mock('../../api/laboApi', () => ({
  creerSujetLabo: vi.fn(),
  getProfesseursLabo: vi.fn(),
  getSujetsLabo: vi.fn(),
  importerSujetsCsv: vi.fn(),
  modifierSujetLabo: vi.fn(),
  supprimerSujetLabo: vi.fn(),
}));
vi.mock('../../api/professeurApi', () => ({ getFormationsDoctorales: vi.fn() }));
vi.mock('../../components/FileUpload', () => ({ default: () => null }));

vi.mock('../../components/DataTable', () => ({
  default: ({ colonnes, lignes }) => lignes.map((ligne) => (
    <div key={ligne.id}>{colonnes.find((colonne) => colonne.cle === 'actions').rendu(ligne)}</div>
  )),
}));

describe('Sujets du laboratoire', () => {
  afterEach(cleanup);

  beforeEach(() => {
    vi.clearAllMocks();
    getSujetsLabo.mockResolvedValue({
      count: 1,
      results: [{
        id: 80,
        titre: 'Sujet publié',
        description: '',
        publier: true,
        professeur: { id: 4, nom: 'Alami', prenom: 'Omar' },
        coDirecteur: { id: 6, nom: 'Externe', prenom: 'Sara' },
        formationDoctorale: { id: 5, titre: 'Informatique' },
      }],
    });
    getProfesseursLabo.mockResolvedValue({ count: 1, results: [{ id: 4, nom: 'Alami', prenom: 'Omar' }] });
    getFormationsDoctorales.mockResolvedValue({ count: 1, results: [{ id: 5, titre: 'Informatique' }] });
    modifierSujetLabo.mockResolvedValue({});
  });

  it('conserve un co-directeur d’un autre labo et n’envoie pas la publication', async () => {
    render(<SujetsLabo />);
    fireEvent.click(await screen.findByRole('button', { name: 'Modifier Sujet publié' }));
    expect(screen.getByRole('combobox', { name: /Co-directeur/ }).textContent).toBe('Sara Externe');
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));

    await waitFor(() => expect(modifierSujetLabo).toHaveBeenCalledTimes(1));
    const [id, donnees] = modifierSujetLabo.mock.calls[0];
    expect(id).toBe(80);
    expect(donnees.coDirecteurId).toBe(6);
    expect(donnees).not.toHaveProperty('publier');
  });
});
