import api from './axios';

/** Profil de l'utilisateur connecté, commun aux espaces professeur et directeur de laboratoire. */
export async function getProfil(signal) {
  const { data } = await api.get('/professeur/profil/', { signal });
  return data;
}

/** champs : { nom, prenom, telephone, grade, specialite } ; photo : File ou null. */
export async function modifierProfil(champs, photo, supprimerPhoto) {
  const formulaire = new FormData();
  Object.entries(champs).forEach(([cle, valeur]) => formulaire.append(cle, valeur ?? ''));
  if (photo) formulaire.append('photo', photo);
  formulaire.append('supprimerPhoto', String(Boolean(supprimerPhoto)));
  const { data } = await api.put('/professeur/profil/', formulaire, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}
