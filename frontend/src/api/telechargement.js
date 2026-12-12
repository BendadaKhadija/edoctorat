import api from './axios';

/**
 * Outils communs aux fichiers src/api de Personne 1.
 * Utilise l'instance axios de Personne 2 (le jeton JWT est envoye automatiquement).
 */

/** Fabrique une fonction (limit, offset) => { count, next, previous, results } */
export const page = (url) => (limit, offset) =>
  api.get(url, { params: { limit, offset } }).then((r) => r.data);

/** Telecharge un PDF renvoye par le backend. */
export const telechargerPdf = (url, nomFichier) =>
  api.get(url, { responseType: 'blob' }).then((r) => {
    const lienObjet = URL.createObjectURL(r.data);
    const lien = document.createElement('a');
    lien.href = lienObjet;
    lien.download = nomFichier;
    lien.click();
    URL.revokeObjectURL(lienObjet);
  });
