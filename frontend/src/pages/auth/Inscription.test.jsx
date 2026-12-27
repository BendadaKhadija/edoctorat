import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import '../../i18n';
import Inscription from './Inscription';
import PreInscription from './PreInscription';
import { demanderInscription, getPays, inscrireCandidat, verifierLien } from '../../api/inscriptionApi';

const login = vi.fn();
vi.mock('../../auth/useAuth', () => ({ default: () => ({ login }) }));
vi.mock('../../api/inscriptionApi');

beforeEach(() => {
  vi.clearAllMocks();
  getPays.mockResolvedValue(['Maroc']);
  verifierLien.mockResolvedValue({ nom: 'Alami', prenom: 'Sara', email: 'sara@example.com' });
});
afterEach(cleanup);

const ouvrir = (adresse) => render(
  <MemoryRouter initialEntries={[adresse]}>
    <Routes>
      <Route path="/candidat/pre-register" element={<PreInscription />} />
      <Route path="/candidat/register" element={<Inscription />} />
    </Routes>
  </MemoryRouter>,
);
const ecrire = (label, valeur) => fireEvent.change(screen.getByLabelText(label), { target: { value: valeur } });

it('etape 1 : envoie la demande puis invite a lire ses emails', async () => {
  demanderInscription.mockResolvedValue({});
  ouvrir('/candidat/pre-register');
  ecrire(/Prénom/, 'Sara');
  ecrire(/^Nom/, 'Alami');
  ecrire(/Email/, 'sara@example.com');
  fireEvent.submit(document.querySelector('form'));
  await screen.findByText('Vérifiez votre email');
  expect(demanderInscription).toHaveBeenCalledWith({ prenom: 'Sara', nom: 'Alami', email: 'sara@example.com' });
});

it('un lien refuse propose de refaire la demande', async () => {
  verifierLien.mockRejectedValue({ response: { status: 400, data: { message: 'Lien expiré' } } });
  ouvrir('/candidat/register#token=vieux');
  await screen.findByText('Lien expiré');
  expect(screen.getByRole('link', { name: 'Demander un nouveau lien' })).toBeTruthy();
});

it('deux mots de passe differents : rien n est envoye', async () => {
  ouvrir('/candidat/register#token=abc');
  await screen.findByText(/sara@example.com/);
  ecrire(/^Mot de passe/, 'motdepasse1');
  ecrire(/Confirmer/, 'motdepasse2');
  fireEvent.submit(document.querySelector('form'));
  await screen.findByText('Les deux mots de passe sont différents.');
  expect(inscrireCandidat).not.toHaveBeenCalled();
});

it('compte cree : le jeton du lien est envoye, puis connexion automatique', async () => {
  inscrireCandidat.mockResolvedValue({});
  login.mockResolvedValue({});
  ouvrir('/candidat/register#token=abc');
  await screen.findByText(/sara@example.com/);
  ecrire(/^Mot de passe/, 'motdepasse1');
  ecrire(/Confirmer/, 'motdepasse1');
  fireEvent.submit(document.querySelector('form'));
  await waitFor(() => expect(login).toHaveBeenCalledWith('sara@example.com', 'motdepasse1'));
  const envoye = inscrireCandidat.mock.calls[0][0];
  expect(envoye.token).toBe('abc');
  expect(envoye).not.toHaveProperty('confirmation');
});
