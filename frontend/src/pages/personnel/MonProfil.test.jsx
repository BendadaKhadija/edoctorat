import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import MonProfil from './MonProfil';
import { getProfil, modifierProfil } from '../../api/profilApi';

const rechargerUtilisateur = vi.fn();
vi.mock('../../auth/useAuth', () => ({ default: () => ({ rechargerUtilisateur }) }));
vi.mock('../../api/profilApi', () => ({ getProfil: vi.fn(), modifierProfil: vi.fn() }));

const profil = {
  nom: 'El Alaoui', prenom: 'Hasnae', email: 'hasnae@usmba.ac.ma', grade: 'PES', specialite: 'IA',
  telephone: null, laboratoire: 'SIA', etablissement: 'FST', pathPhoto: 'photos/a.png',
};
const Page = ({ actions, children }) => <div>{actions}{children}</div>;
const fichier = (type) => new File(['x'], 'moi.png', { type });

afterEach(cleanup);
beforeEach(() => {
  vi.clearAllMocks();
  URL.createObjectURL = vi.fn(() => 'blob:apercu');
  URL.revokeObjectURL = vi.fn();
  rechargerUtilisateur.mockResolvedValue({});
  getProfil.mockResolvedValue(profil);
  modifierProfil.mockResolvedValue({ ...profil, specialite: 'Informatique' });
});

async function ouvrir() {
  render(<MonProfil Page={Page} />);
  fireEvent.click(await screen.findByRole('button', { name: 'Modifier le profil' }));
}

it('montre l’aperçu, enregistre puis met à jour le header', async () => {
  await ouvrir();
  fireEvent.change(screen.getByLabelText('Fichier de la photo'), { target: { files: [fichier('image/png')] } });
  expect(screen.getByRole('img').getAttribute('src')).toBe('blob:apercu');
  expect(modifierProfil).not.toHaveBeenCalled();
  fireEvent.change(screen.getByLabelText('Spécialité'), { target: { value: 'Informatique' } });
  fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));

  expect(await screen.findByText('Votre profil est enregistré.')).toBeTruthy();
  const [champs, photo, supprimer] = modifierProfil.mock.calls[0];
  expect(champs.specialite).toBe('Informatique');
  expect(champs).not.toHaveProperty('email');
  expect(photo).toBeInstanceOf(File);
  expect(supprimer).toBe(false);
  await waitFor(() => expect(rechargerUtilisateur).toHaveBeenCalled());
});

it('annule sans rien envoyer et remet la photo d’origine', async () => {
  await ouvrir();
  fireEvent.click(screen.getByRole('button', { name: 'Supprimer la photo' }));
  expect(screen.queryByRole('img')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Annuler' }));

  expect(screen.getByRole('img').getAttribute('src')).toContain('photos/a.png');
  expect(modifierProfil).not.toHaveBeenCalled();
});

it('refuse un fichier qui n’est pas une image', async () => {
  await ouvrir();
  fireEvent.change(screen.getByLabelText('Fichier de la photo'), { target: { files: [fichier('application/pdf')] } });
  expect(screen.getByText('La photo doit être une image JPG ou PNG.')).toBeTruthy();
});
