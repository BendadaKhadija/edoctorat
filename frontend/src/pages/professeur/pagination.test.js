import { describe, expect, it, vi } from 'vitest';

import { chargerToutesLesPages } from './pagination.js';

describe('chargement paginé des données Professeur', () => {
  it('récupère toutes les pages en avançant selon le nombre reçu', async () => {
    const signal = new AbortController().signal;
    const charger = vi.fn()
      .mockResolvedValueOnce({ count: 3, results: [{ id: 1 }, { id: 2 }] })
      .mockResolvedValueOnce({ count: 3, results: [{ id: 3 }] });

    await expect(chargerToutesLesPages(charger, signal, 2))
      .resolves.toEqual([{ id: 1 }, { id: 2 }, { id: 3 }]);
    expect(charger).toHaveBeenNthCalledWith(1, 2, 0, signal);
    expect(charger).toHaveBeenNthCalledWith(2, 2, 2, signal);
  });

  it('termine proprement lorsque le backend renvoie une page vide', async () => {
    const charger = vi.fn().mockResolvedValue({ count: 12, results: [] });

    await expect(chargerToutesLesPages(charger, undefined, 5)).resolves.toEqual([]);
    expect(charger).toHaveBeenCalledTimes(1);
  });
});
