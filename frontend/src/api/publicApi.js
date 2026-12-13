import api from './axios';

// Endpoints publics (faits par Personne 1) : pas besoin d'etre connecte.

/** Liste paginee { count, results } -> on demande tout d'un coup (il y en a peu). */
export async function getFormations() {
  const { data } = await api.get('/formation-doctorale/', { params: { limit: 100 } });
  return data.results;
}

export async function getLaboratoires() {
  const { data } = await api.get('/get_labo_candidat/', { params: { limit: 100 } });
  return data.results;
}

/** [{ id, action, dateDebut, dateFin, pour: 'candidat' | 'professeur' }] */
export async function getCalendrier() {
  const { data } = await api.get('/get-calendrier/');
  return data;
}
