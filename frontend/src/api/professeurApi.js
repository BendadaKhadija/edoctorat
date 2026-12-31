import api from './axios';

export async function getSujetsProfesseur(limit = 50, offset = 0, signal) {
  const { data } = await api.get('/sujets/', {
    params: { limit, offset },
    signal,
  });
  return data;
}

export async function creerSujetProfesseur(sujet) {
  const { data } = await api.post('/sujets/', sujet);
  return data;
}

export async function modifierSujetProfesseur(id, sujet) {
  const { data } = await api.put(`/sujets/${encodeURIComponent(id)}/`, sujet);
  return data;
}

export async function supprimerSujetProfesseur(id) {
  await api.delete(`/sujets/${encodeURIComponent(id)}/`);
}

/** Tous les co-directeurs possibles (le backend limite une page a 200). */
export async function getProfesseurs(signal) {
  const professeurs = [];
  let total = 0;
  do {
    const { data } = await api.get('/get-professeurs/', {
      params: { limit: 200, offset: professeurs.length },
      signal,
    });
    if (!data.results.length) break;
    professeurs.push(...data.results);
    total = data.count;
  } while (professeurs.length < total);
  return professeurs;
}

export async function getCommissionsProfesseur(limit = 50, offset = 0, signal) {
  const { data } = await api.get('/participant/', {
    params: { limit, offset },
    signal,
  });
  return data;
}

export async function getCandidatsProfesseur(limit = 50, offset = 0, signal) {
  const { data } = await api.get('/get-professeur-candidats/', {
    params: { limit, offset },
    signal,
  });
  return data;
}

export async function getInscriptionsProfesseur(limit = 50, offset = 0, signal) {
  const { data } = await api.get('/inscrits/', {
    params: { limit, offset },
    signal,
  });
  return data;
}

export async function getEvaluationsProfesseur(limit = 50, offset = 0, signal, filtres = {}) {
  const { data } = await api.get('/examiner/', {
    params: { limit, offset, ...filtres },
    signal,
  });
  return data;
}

export async function modifierEvaluationProfesseur(id, evaluation) {
  const { data } = await api.put(`/examiner/${encodeURIComponent(id)}/`, evaluation);
  return data;
}

export async function convoquerCandidat(examinerId) {
  await api.post(`/convoque-candidat/${encodeURIComponent(examinerId)}/`, {});
}

export async function getFormationsDoctorales(limit = 50, offset = 0, signal) {
  const { data } = await api.get('/formation-doctorale/', {
    params: { limit, offset },
    signal,
  });
  return data;
}

export async function getDossierCandidat(candidatId, signal) {
  const { data } = await api.get(`/dossiers/${encodeURIComponent(candidatId)}/`, { signal });
  return data;
}

/** langue : 'fr' ou 'ar'. Sans commission, le PV réunit toutes les commissions du sujet. */
export async function getPvSujet(sujetId, commissionId, langue = 'fr') {
  const { data } = await api.get(`/pv/sujet/${encodeURIComponent(sujetId)}/`, {
    params: commissionId ? { commissionId, langue } : { langue },
    responseType: 'blob',
  });
  return data;
}

export async function getSelectionCommission(commissionId, sujetId, signal) {
  const { data } = await api.get(
    `/commissions/${encodeURIComponent(commissionId)}/sujets/${encodeURIComponent(sujetId)}/selection/`,
    { signal }
  );
  return data;
}

export async function enregistrerSelectionCommission(commissionId, sujetId, candidatIds) {
  const { data } = await api.put(
    `/commissions/${encodeURIComponent(commissionId)}/sujets/${encodeURIComponent(sujetId)}/selection/`,
    { candidatIds }
  );
  return data;
}

export async function validerSelectionCommission(commissionId, sujetId) {
  const { data } = await api.post(
    `/commissions/${encodeURIComponent(commissionId)}/sujets/${encodeURIComponent(sujetId)}/selection/valider/`,
    {}
  );
  return data;
}
