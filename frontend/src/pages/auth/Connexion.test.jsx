import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';

import api, { API_URL } from '../../api/axios';
import Connexion from './Connexion';

vi.mock('../../api/axios', () => ({
  default: {
    get: vi.fn(),
  },
  API_URL: 'http://localhost:8443',
}));

describe('connexion Google du personnel', () => {
  afterEach(cleanup);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('ne propose pas le démarrage OAuth tant que le backend ne l’annonce pas disponible', async () => {
    api.get.mockResolvedValue({ data: { enabled: false } });

    render(
      <MemoryRouter>
        <Connexion />
      </MemoryRouter>
    );

    const bouton = await screen.findByRole('button', {
      name: 'Personnel de l’université (Google indisponible)',
    });
    await waitFor(() => expect(api.get).toHaveBeenCalledWith('/auth/oauth2/google/status/'));
    expect(bouton.getAttribute('aria-disabled')).toBe('true');
    expect(bouton.getAttribute('href')).toBeNull();
  });

  it('ne transforme pas une erreur de statut en bouton Google actif', async () => {
    api.get.mockRejectedValue(new Error('backend unavailable'));

    render(
      <MemoryRouter>
        <Connexion />
      </MemoryRouter>
    );

    const bouton = await screen.findByRole('button', {
      name: 'Personnel de l’université (Google indisponible)',
    });
    expect(bouton.getAttribute('aria-disabled')).toBe('true');
  });

  it('construit une navigation OAuth côté backend si le backend la déclare active', async () => {
    api.get.mockResolvedValue({ data: { enabled: true } });

    render(
      <MemoryRouter>
        <Connexion />
      </MemoryRouter>
    );

    const lien = await screen.findByRole('link', {
      name: "Personnel de l'université (Google)",
    });
    expect(lien.getAttribute('href'))
      .toBe(new URL('/oauth2/authorization/google', API_URL).toString());
  });
});
