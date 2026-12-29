import api from './axios';

// Mot de passe oublie d'un candidat (Personne 2), sans etre connecte.

/** Envoie le lien par email. */
export const demanderNouveauMotDePasse = (email) => api.post('/request-password-reset/', { email });

/** Change le mot de passe avec le jeton du lien. */
export const changerMotDePasse = (token, password) => api.patch('/perform-password-reset/', { token, password });
