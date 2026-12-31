import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import '../../i18n';
import PublicLayout from '../../layouts/PublicLayout';
import Diaporama from './Diaporama';
import LienHublot from './LienHublot';
import { DIAPORAMA, PHOTOS } from './photos';

beforeEach(() => { window.scrollTo = vi.fn(() => Promise.resolve()); /* comme les Chrome recents */ });
afterEach(cleanup);

const hublots = () => screen.getAllByRole('button', { name: /^Voir la photo/ });
const photo = () => document.querySelector('.hb-scene img:last-child').getAttribute('src');
const charger = () => hublots().forEach((b) => fireEvent.load(b.querySelector('img')));

it('le diaporama passe a la photo suivante, precedente ou choisie', () => {
  render(<Diaporama><h1>Titre</h1></Diaporama>);
  charger();
  expect(photo()).toBe(PHOTOS[DIAPORAMA[0]].src);
  fireEvent.click(screen.getByRole('button', { name: 'Photo suivante' }));
  expect(photo()).toBe(PHOTOS[DIAPORAMA[1]].src);
  fireEvent.click(screen.getByRole('button', { name: 'Photo précédente' }));
  fireEvent.click(screen.getByRole('button', { name: 'Photo précédente' }));
  expect(photo()).toBe(PHOTOS[DIAPORAMA.at(-1)].src);
  fireEvent.click(hublots()[2]);
  expect(photo()).toBe(PHOTOS[DIAPORAMA[2]].src);
});

it('avance tout seul quand le cercle a fait le tour', () => {
  render(<Diaporama />);
  charger();
  fireEvent.animationEnd(document.querySelector('.hb-hublots circle'));
  expect(photo()).toBe(PHOTOS[DIAPORAMA[1]].src);
});

it('sans Internet, les photos introuvables sont retirees', () => {
  render(<Diaporama />);
  const [a, b, c, d] = hublots().map((h) => h.querySelector('img'));
  fireEvent.load(a);
  fireEvent.error(b);
  fireEvent.load(c);
  fireEvent.error(d);
  expect(hublots()).toHaveLength(2);
  fireEvent.click(screen.getByRole('button', { name: 'Photo suivante' }));
  expect(photo()).toBe(PHOTOS[DIAPORAMA[2]].src);
});

it('LienHublot navigue, avec ou sans startViewTransition', async () => {
  const ouvrir = () => render(
    <MemoryRouter initialEntries={['/a']}>
      <Routes>
        <Route path="/a" element={<LienHublot to="/b">Aller</LienHublot>} />
        <Route path="/b" element={<p>Arrivee</p>} />
      </Routes>
    </MemoryRouter>,
  );
  ouvrir();
  fireEvent.click(screen.getByText('Aller'));
  await screen.findByText('Arrivee');
  cleanup();

  let fini;
  document.startViewTransition = vi.fn((changer) => { fini = changer(); });
  ouvrir();
  fireEvent.click(screen.getByText('Aller'));
  await screen.findByText('Arrivee');
  await fini;
  expect(document.startViewTransition).toHaveBeenCalledOnce();
  delete document.startViewTransition;
});

it('changer de page publique remonte en haut', async () => {
  render(
    <MemoryRouter initialEntries={['/home/ced']}>
      <Routes>
        <Route path="/home" element={<PublicLayout />}>
          <Route path="ced" element={<p>Page CED</p>} />
          <Route path="conseils" element={<p>Page conseils</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
  window.scrollTo.mockClear();
  fireEvent.click(screen.getByRole('link', { name: 'Conseils' }));
  await screen.findByText('Page conseils');
  expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
});
