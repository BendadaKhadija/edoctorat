import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import api from '../../api/axios';
import AuthContext from '../../auth/contexte';
import GoogleOAuthCallback from './GoogleOAuthCallback';

vi.mock('../../api/axios', () => ({
  default: {
    post: vi.fn(),
  },
}));

describe('retour OAuth Google', () => {
  afterEach(cleanup);

  beforeEach(() => {
    vi.clearAllMocks();
    api.post.mockResolvedValue({
      data: { access: 'jwt-access', refresh: 'jwt-refresh' },
    });
  });

  it('échange le code éphémère puis connecte le rôle professeur de la base', async () => {
    const auth = {
      connecterAvecJetons: vi.fn().mockResolvedValue({
        groups: ['professeur', 'directeur_labo'],
      }),
      changerRole: vi.fn(),
      logout: vi.fn(),
    };

    render(
      <AuthContext.Provider value={auth}>
        <MemoryRouter initialEntries={['/oauth2/callback#code=single-use-code']}>
          <Routes>
            <Route path="/oauth2/callback" element={<GoogleOAuthCallback />} />
            <Route path="/professeur/tableau-de-bord" element={<p>Dashboard professeur</p>} />
            <Route path="/connexion" element={<p>Connexion</p>} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    );

    expect(await screen.findByText('Dashboard professeur')).toBeTruthy();
    expect(api.post).toHaveBeenCalledWith(
      '/auth/oauth2/google/exchange/',
      { code: 'single-use-code' }
    );
    expect(auth.connecterAvecJetons).toHaveBeenCalledWith('jwt-access', 'jwt-refresh');
    expect(auth.changerRole).toHaveBeenCalledWith('professeur');
    expect(auth.logout).not.toHaveBeenCalled();
  });

  it('redirige vers la connexion sans code éphémère', async () => {
    const auth = {
      connecterAvecJetons: vi.fn(),
      changerRole: vi.fn(),
      logout: vi.fn(),
    };

    render(
      <AuthContext.Provider value={auth}>
        <MemoryRouter initialEntries={['/oauth2/callback']}>
          <Routes>
            <Route path="/oauth2/callback" element={<GoogleOAuthCallback />} />
            <Route path="/connexion" element={<p>Connexion</p>} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    );

    await waitFor(() => expect(screen.getByText('Connexion')).toBeTruthy());
    expect(api.post).not.toHaveBeenCalled();
  });
});
