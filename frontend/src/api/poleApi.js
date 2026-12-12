import axios from 'axios';

/**
 * Appels au backend pour l'espace du directeur de pole.
 * TEMPORAIRE : axios direct. Quand Personne 2 aura pousse src/api/axios.js
 * (avec le token JWT), on remplacera seulement l'import ci-dessus.
 */
const api = axios.create({ baseURL: '/api' });

// Listes paginees : renvoient { count, next, previous, results }
export const getSujets = (limit, offset) =>
  api.get('/get-all-sujets/', { params: { limit, offset } }).then((r) => r.data);

// Publier des sujets : ids = [1, 2] ; liste vide = tous les sujets non publies
export const publierSujets = (ids) =>
  api.patch('/publier-sujets/', { ids }).then((r) => r.data);
