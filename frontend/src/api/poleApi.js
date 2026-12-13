import api from './axios';
import { page, telechargerPdf } from './telechargement';

export { messageErreur } from './axios';

// Listes paginees : renvoient { count, next, previous, results }
export const getSujets = page('/get-all-sujets/');
export const getCommissions = page('/get-all-commissions/');
export const getCandidats = page('/get-all-candidats/');
export const getResultats = page('/get-all-resultats/');
export const getInscriptions = page('/get-all-inscriptions/');

// Calendrier
export const getCalendrier = () => api.get('/get-calendrier/').then((r) => r.data);
export const updateCalendrier = (id, dateDebut, dateFin) =>
  api.patch(`/update-calendrier/${id}/`, { dateDebut, dateFin }).then((r) => r.data);

// Publications
export const publierSujets = (ids) => api.patch('/publier-sujets/', { ids }).then((r) => r.data);
export const publierListePrincipale = () => api.post('/publier-liste-principale/').then((r) => r.data);
export const publierListeAttente = () => api.post('/publier-liste-attente/').then((r) => r.data);

// Rapport PDF
export const telechargerRapportInscription = () =>
  telechargerPdf('/get-rapport-inscription/', 'rapport-inscription-pole.pdf');
