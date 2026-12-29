import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import '../../i18n';
import LoginCandidat from './LoginCandidat';
import MotDePasseOublie from './MotDePasseOublie';
import NouveauMotDePasse from './NouveauMotDePasse';
import { changerMotDePasse, demanderNouveauMotDePasse } from '../../api/motDePasseApi';

vi.mock('../../auth/useAuth', () => ({ default: () => ({ login: vi.fn() }) }));
vi.mock('../../api/motDePasseApi');

beforeEach(() => vi.clearAllMocks());
afterEach(cleanup);

const ouvrir = (adresse) => render(
  <MemoryRouter initialEntries={[adresse]}>
    <Routes>
      <Route path="/candidat/login" element={<LoginCandidat />} />
      <Route path="/candidat/recover_password" element={<MotDePasseOublie />} />
      <Route path="/candidat/perform-reset" element={<NouveauMotDePasse />} />
    </Routes>
  </MemoryRouter>,
);
const ecrire = (label, valeur) => fireEvent.change(screen.getByLabelText(label), { target: { value: valeur } });
const valider = () => fireEvent.submit(document.querySelector('form'));

it('la page de connexion mene a la demande de lien', async () => {
  demanderNouveauMotDePasse.mockResolvedValue({});
  ouvrir('/candidat/login');
  fireEvent.click(screen.getByRole('link', { name: 'Mot de passe oublié ?' }));
  ecrire(/Email/, ' sara@example.com ');
  valider();
  await screen.findByText('Vérifiez votre email');
  expect(demanderNouveauMotDePasse).toHaveBeenCalledWith('sara@example.com');
});

it('mots de passe differents : rien n est envoye', async () => {
  ouvrir('/candidat/perform-reset#token=abc');
  ecrire(/^Mot de passe/, 'motdepasse1');
  ecrire(/Confirmer/, 'motdepasse2');
  valider();
  await screen.findByText('Les deux mots de passe sont différents.');
  expect(changerMotDePasse).not.toHaveBeenCalled();
});

it('mot de passe change : retour a la connexion avec un message', async () => {
  changerMotDePasse.mockResolvedValue({});
  ouvrir('/candidat/perform-reset#token=abc');
  ecrire(/^Mot de passe/, 'motdepasse1');
  ecrire(/Confirmer/, 'motdepasse1');
  valider();
  // La page suivante redessine la mosaique : plus lent qu'une seconde dans jsdom.
  await screen.findByText('Votre mot de passe est changé. Connectez-vous.', {}, { timeout: 4000 });
  expect(changerMotDePasse).toHaveBeenCalledWith('abc', 'motdepasse1');
});

it('lien deja utilise : le message du backend est affiche', async () => {
  changerMotDePasse.mockRejectedValue({ response: { status: 400, data: { message: 'Lien déjà utilisé' } } });
  ouvrir('/candidat/perform-reset#token=vieux');
  ecrire(/^Mot de passe/, 'motdepasse1');
  ecrire(/Confirmer/, 'motdepasse1');
  valider();
  await screen.findByText('Lien déjà utilisé');
});
