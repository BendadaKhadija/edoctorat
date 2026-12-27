import api from './axios';
import { telechargerPdf } from './telechargement';

// Espace scolarite (Personne 2)

/** Tableau de bord : compteurs, periode d'inscription, dossiers par formation. */
export const getStatistiques = () => api.get('/scolarite/statistiques/').then((r) => r.data);

/** filtres : { recherche: CNE ou nom, valider: true | false | undefined, formation: id, ced: id } */
export const getDossiers = (filtres, limit, offset) =>
  api.get('/scolarite/', { params: { ...filtres, limit, offset } }).then((r) => r.data);

export const getDossier = (id) => api.get(`/scolarite/${id}/`).then((r) => r.data);

/** controle : { valider, piecesRecues: ['CIN', ...], remarque } */
export const controlerDossier = (id, controle) => api.patch(`/scolarite/${id}/`, controle).then((r) => r.data);

export const telechargerRecu = (id, cne) => telechargerPdf(`/scolarite/${id}/recu/`, `recu-depot-${cne}.pdf`);

/** format : 'csv' (Excel) ou 'pdf'. Les filtres vides sont ignores. */
export const telechargerRegistre = (format, filtres) => {
  const params = new URLSearchParams(Object.entries(filtres).filter(([, valeur]) => valeur));
  return telechargerPdf(`/scolarite/registre/${format}/?${params}`, `registre-doctorants.${format}`);
};
