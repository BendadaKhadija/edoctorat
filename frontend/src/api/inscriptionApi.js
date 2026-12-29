import api from './axios';

// Creation du compte d'un candidat (Personne 2), sans etre connecte.

/** Etape 1 : envoie le lien de confirmation. */
export const demanderInscription = (demande) => api.post('/confirm-email/', demande);

/** Etape 2 : contenu du lien -> { nom, prenom, email }. */
export const verifierLien = (token) => api.post('/verify-token/', { token }).then((r) => r.data);

/** Etape 3 : cree le compte. */
export const inscrireCandidat = (formulaire) => api.post('/register/candidat/', formulaire);

export const getPays = () => api.get('/get-pays/').then((r) => r.data);
