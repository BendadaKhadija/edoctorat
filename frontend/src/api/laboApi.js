import api from './axios';

export async function getCommissions(limit, offset, signal) {
  const { data } = await api.get('/commission/', {
    params: { limit, offset },
    signal,
  });
  return data;
}

export async function creerCommission(commission) {
  const { data } = await api.post('/commission/', commission);
  return data;
}

export async function modifierCommission(id, commission) {
  const { data } = await api.put(`/commission/${encodeURIComponent(id)}/`, commission);
  return data;
}

export async function supprimerCommission(id) {
  await api.delete(`/commission/${encodeURIComponent(id)}/`);
}

export async function getSujetsLabo(limit, offset, signal) {
  const { data } = await api.get('/sujetslabo/', {
    params: { limit, offset },
    signal,
  });
  return data;
}

export async function creerSujetLabo(sujet) {
  const { data } = await api.post('/sujetslabo/', sujet);
  return data;
}

export async function modifierSujetLabo(id, sujet) {
  const { data } = await api.put(`/sujetslabo/${encodeURIComponent(id)}/`, sujet);
  return data;
}

export async function supprimerSujetLabo(id) {
  await api.delete(`/sujetslabo/${encodeURIComponent(id)}/`);
}

export async function getProfesseursLabo(limit = 50, offset = 0, signal) {
  const { data } = await api.get('/labo_professeur/', {
    params: { limit, offset },
    signal,
  });
  return data;
}

export async function getEquipeLabo(limit = 50, offset = 0, signal) {
  const { data } = await api.get('/labo/equipe/', { params: { limit, offset }, signal });
  return data;
}

export async function getCandidatsLabo(limit = 50, offset = 0, signal) {
  const { data } = await api.get('/labo_candidat/', {
    params: { limit, offset },
    signal,
  });
  return data;
}

export async function getCandidatsSujet(sujetId, limit = 50, offset = 0, signal) {
  const { data } = await api.get(`/get-sujet-candidat/${encodeURIComponent(sujetId)}/`, {
    params: { limit, offset },
    signal,
  });
  return data;
}

export async function getPvGlobalLabo(langue = 'fr') {
  const { data } = await api.get('/pv/labo/', { params: { langue }, responseType: 'blob' });
  return data;
}

export async function importerSujetsCsv(fichier) {
  const formData = new FormData();
  formData.append('fichier', fichier);
  const { data } = await api.post('/sujetslabo/import-csv/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function getResultatsLabo(limit = 50, offset = 0, signal) {
  const { data } = await api.get('/labo/resultats/', {
    params: { limit, offset },
    signal,
  });
  return data;
}

/** Validation définitive d'un résultat par le directeur de laboratoire. */
export async function validerResultatLabo(id) {
  const { data } = await api.put(`/labo_valider_examiner/${encodeURIComponent(id)}/`, { valider: true });
  return data;
}

export async function getInscritsLabo(limit = 50, offset = 0, signal) {
  const { data } = await api.get('/labo/inscrits/', {
    params: { limit, offset },
    signal,
  });
  return data;
}
