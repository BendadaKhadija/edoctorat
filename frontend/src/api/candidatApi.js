import api from './axios';

/**
 * Tous les appels de l'espace candidat (Personne 3).
 * api vient de axios.js (Personne 2) : il ajoute le jeton tout seul.
 */

// ---------------------------------------------------------- mes informations
export const getMesInfos = () => api.get('/candidat-info/').then((r) => r.data);

export function modifierMesInfos(valeurs, photo, cv) {
  const formulaire = new FormData();
  Object.entries(valeurs).forEach(([cle, valeur]) => {
    if (valeur !== null && valeur !== undefined) formulaire.append(cle, valeur);
  });
  if (photo) formulaire.append('pathPhoto', photo);
  if (cv) formulaire.append('pathCv', cv);
  return api.put('/candidat-info/', formulaire).then((r) => r.data);
}

// ------------------------------------------------------------------- sujets
export const getSujetsPublies = (params) =>
  api.get('/get-published-subjects/', { params }).then((r) => r.data);

// ------------------------------------------------------------- candidatures
export const getMesCandidatures = () =>
  api.get('/candidat-postules/').then((r) => r.data);

export const postuler = (sujetId) =>
  api.post('/candidat-postules/', { sujetId }).then((r) => r.data);

// Attention : le backend attend l id de la CANDIDATURE (Postuler), pas celui du sujet.
export const retirerCandidature = (candidatureId) =>
  api.delete(`/candidat-postules/${candidatureId}/`);

// ------------------------------------------------------------- mon parcours
export const getMonParcours = () =>
  api.get('/candidat-parcours/').then((r) => r.data);

function formulaireDiplome(valeurs, diplomeFile, releveFile) {
  const formulaire = new FormData();
  Object.entries(valeurs).forEach(([cle, valeur]) => {
    if (valeur !== null && valeur !== undefined) formulaire.append(cle, valeur);
  });
  if (diplomeFile) formulaire.append('diplomeFile', diplomeFile);
  if (releveFile) formulaire.append('releveFile', releveFile);
  return formulaire;
}

export const ajouterDiplome = (valeurs, diplomeFile, releveFile) =>
  api.post('/candidat-parcours/', formulaireDiplome(valeurs, diplomeFile, releveFile))
     .then((r) => r.data);

export const modifierDiplome = (id, valeurs, diplomeFile, releveFile) =>
  api.put(`/candidat-parcours/${id}/`, formulaireDiplome(valeurs, diplomeFile, releveFile))
     .then((r) => r.data);

export const supprimerDiplome = (id) => api.delete(`/candidat-parcours/${id}/`);

// ----------------------------------------------------- notifications et inscription
export const getMesNotifications = () =>
  api.get('/get-candidat-notifications/').then((r) => r.data);

export const sInscrire = (sujetId) =>
  api.post(`/add-inscription/${sujetId}/`).then((r) => r.data);

// ------------------------------------------- dossier complet (vu par les profs)
export const getProfilCandidat = (id) =>
  api.get(`/get-candidat-profile/${id}`).then((r) => r.data);