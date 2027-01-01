import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import Sujets from './Sujets';
import {
  creerSujetProfesseur,
  getFormationsDoctorales,
  getProfesseurs,
  getSujetsProfesseur,
  modifierSujetProfesseur,
} from '../../api/professeurApi';

// Les menus déroulants MUI sont lents à ouvrir dans jsdom
vi.setConfig({ testTimeout: 20000 });

vi.mock('../../api/professeurApi', () => ({
  creerSujetProfesseur: vi.fn(),
  getFormationsDoctorales: vi.fn(),
  getProfesseurs: vi.fn(),
  getSujetsProfesseur: vi.fn(),
  modifierSujetProfesseur: vi.fn(),
  supprimerSujetProfesseur: vi.fn(),
}));

vi.mock('../../components/DataTable', () => ({
  default: ({ colonnes, lignes }) => lignes.map((ligne) => (
    <div key={ligne.id}>{colonnes.find((colonne) => colonne.cle === 'actions').rendu(ligne)}</div>
  )),
}));

const sujet = {
  id: 33,
  titre: 'Sujet A',
  description: 'Description',
  publier: true,
  modifiable: true,
  professeur: { id: 7, nom: 'Moi', prenom: 'Prof' },
  coDirecteur: { id: 8, nom: 'Zahra', prenom: 'Lina' },
  formationDoctorale: { id: 5, titre: 'Informatique' },
};

async function choisir(champ, option) {
  fireEvent.mouseDown(screen.getByRole('combobox', { name: champ }));
  fireEvent.click(await screen.findByRole('option', { name: option }));
}

describe('Sujets du professeur', () => {
  afterEach(cleanup);

  beforeEach(() => {
    vi.clearAllMocks();
    getSujetsProfesseur.mockResolvedValue({ count: 1, results: [sujet] });
    getFormationsDoctorales.mockResolvedValue({ count: 1, results: [{ id: 5, titre: 'Informatique' }] });
    getProfesseurs.mockResolvedValue([
      { id: 8, nom: 'Zahra', prenom: 'Lina' },
      { id: 9, nom: 'Alami', prenom: 'Omar' },
    ]);
    modifierSujetProfesseur.mockResolvedValue({});
    creerSujetProfesseur.mockResolvedValue({});
  });

  it('conserve le co-directeur et n’envoie pas la publication à la modification', async () => {
    render(<Sujets />);
    fireEvent.click(await screen.findByRole('button', { name: 'Modifier Sujet A' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Enregistrer' }));

    await waitFor(() => expect(modifierSujetProfesseur).toHaveBeenCalledTimes(1));
    const [id, donnees] = modifierSujetProfesseur.mock.calls[0];
    expect(id).toBe(33);
    expect(donnees.coDirecteurId).toBe(8);
    expect(donnees).not.toHaveProperty('publier');
  });

  it('ne propose ni modification ni suppression au simple co-directeur', async () => {
    getSujetsProfesseur.mockResolvedValue({ count: 1, results: [{ ...sujet, modifiable: false }] });
    render(<Sujets />);

    expect(await screen.findByText('Co-direction')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Modifier Sujet A' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Supprimer Sujet A' })).toBeNull();
  });

  it('permet de changer puis de retirer le co-directeur', async () => {
    render(<Sujets />);
    fireEvent.click(await screen.findByRole('button', { name: 'Modifier Sujet A' }));
    await choisir(/Co-directeur/, 'Omar Alami');
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));
    await waitFor(() => expect(modifierSujetProfesseur).toHaveBeenCalledTimes(1));
    expect(modifierSujetProfesseur.mock.calls[0][1].coDirecteurId).toBe(9);

    cleanup();
    render(<Sujets />);
    fireEvent.click(await screen.findByRole('button', { name: 'Modifier Sujet A' }));
    await choisir(/Co-directeur/, 'Aucun');
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));
    await waitFor(() => expect(modifierSujetProfesseur).toHaveBeenCalledTimes(2));
    expect(modifierSujetProfesseur.mock.calls[1][1].coDirecteurId).toBeNull();
  });
});
