import { beforeEach, describe, expect, it, vi } from 'vitest';

import api from './axios';
import { getPvSujet } from './professeurApi';

vi.mock('./axios', () => ({
  default: {
    get: vi.fn(),
  },
}));

describe('API professeur — téléchargement du PV', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockResolvedValue({ data: new Blob() });
  });

  it('transmet la commission pour générer un PV scoped à celle-ci', async () => {
    await getPvSujet(33, 9, 'ar');

    expect(api.get).toHaveBeenCalledWith('/pv/sujet/33/', {
      params: { commissionId: 9, langue: 'ar' },
      responseType: 'blob',
    });
  });

  it('garde le téléchargement historique par sujet sans commission', async () => {
    await getPvSujet(33);

    expect(api.get).toHaveBeenCalledWith('/pv/sujet/33/', {
      params: { langue: 'fr' },
      responseType: 'blob',
    });
  });
});
