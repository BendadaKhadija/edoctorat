import api from './axios';
import { page } from './telechargement';

export { messageErreur } from './axios';

// Commissions du labo dont le professeur connecte est directeur
export const getCommissionsLabo = page('/commission/');

// commission = { dateCommission: '2027-02-15', heure: '10:00', lieu: '...', professeurs: [1, 2] }
export const creerCommission = (commission) => api.post('/commission/', commission).then((r) => r.data);
export const modifierCommission = (id, commission) => api.put(`/commission/${id}/`, commission).then((r) => r.data);
export const supprimerCommission = (id) => api.delete(`/commission/${id}/`);

// Professeurs du labo (endpoint de Personne 4). Accepte une liste ou une reponse paginee.
export const getProfesseursLabo = () =>
  api.get('/labo_professeur/').then((r) => (Array.isArray(r.data) ? r.data : r.data.results ?? []));
