import axios from 'axios';

/**
 * Instance Axios commune a toute l'equipe (Personne 2).
 *
 * Utilisation dans vos fichiers src/api/xxxApi.js :
 *   import api from './axios';
 *   api.get('/get-all-sujets/', { params: { limit, offset } })   // => http://localhost:8443/api/get-all-sujets/
 *
 * Ce qu'elle fait toute seule :
 *  1. ajoute "Authorization: Bearer <jeton>" a chaque appel ;
 *  2. si le backend repond 401 (jeton expire), demande un nouveau jeton
 *     avec le refresh puis rejoue la requete (comme authorization.interceptor.ts de l'ancien projet).
 */

// Adresse du backend. Pour la changer : VITE_API_URL dans frontend/.env.local
export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8443';

const CLE_ACCESS = 'edoc_access';
const CLE_REFRESH = 'edoc_refresh';

/** Lecture et ecriture des jetons dans le localStorage du navigateur. */
export const jetons = {
  access: () => localStorage.getItem(CLE_ACCESS),
  refresh: () => localStorage.getItem(CLE_REFRESH),
  enregistrer(access, refresh) {
    localStorage.setItem(CLE_ACCESS, access);
    if (refresh) localStorage.setItem(CLE_REFRESH, refresh);
  },
  effacer() {
    localStorage.removeItem(CLE_ACCESS);
    localStorage.removeItem(CLE_REFRESH);
  },
};

const api = axios.create({ baseURL: `${API_URL}/api` });

// 1. Avant chaque requete : on ajoute le jeton s'il existe.
api.interceptors.request.use((config) => {
  const access = jetons.access();
  if (access) config.headers.Authorization = `Bearer ${access}`;
  return config;
});

// Si plusieurs requetes recoivent 401 en meme temps, un seul refresh est envoye.
let refreshEnCours = null;

function rafraichirJeton() {
  if (!refreshEnCours) {
    // axios "nu" (pas api) : pas d'intercepteur, pas de boucle infinie.
    refreshEnCours = axios
      .post(`${API_URL}/api/token/refresh/`, { refresh: jetons.refresh() })
      .then((reponse) => {
        jetons.enregistrer(reponse.data.access);
        return reponse.data.access;
      })
      .finally(() => {
        refreshEnCours = null;
      });
  }
  return refreshEnCours;
}

// 2. Apres chaque reponse : sur 401, on essaie une fois de rafraichir le jeton.
api.interceptors.response.use(
  (reponse) => reponse,
  async (erreur) => {
    const requete = erreur.config;
    const estUnAppelDeConnexion = requete?.url?.includes('/token/');

    if (erreur.response?.status === 401 && requete && !estUnAppelDeConnexion
        && !requete.dejaRejouee && jetons.refresh()) {
      requete.dejaRejouee = true;
      try {
        const access = await rafraichirJeton();
        requete.headers.Authorization = `Bearer ${access}`;
        return api(requete);
      } catch {
        // Refresh refuse (expire) : on deconnecte, AuthProvider ecoute cet evenement.
        jetons.effacer();
        window.dispatchEvent(new Event('edoc:deconnexion'));
      }
    }
    return Promise.reject(erreur);
  }
);

/** Message lisible d'une erreur Axios (le backend renvoie {status, message, errors}). */
export function messageErreur(erreur, parDefaut = 'Une erreur est survenue.') {
  return erreur?.response?.data?.message ?? parDefaut;
}

export default api;
