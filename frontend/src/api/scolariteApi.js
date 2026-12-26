import api from './axios';
import { telechargerPdf } from './telechargement';

// Espace scolarite (Personne 2)

/** filtres : { recherche: CNE ou nom, valider: true | false | undefined } */
export const getDossiers = (filtres, limit, offset) =>
  api.get('/scolarite/', { params: { ...filtres, limit, offset } }).then((r) => r.data);

export const getDossier = (id) => api.get(`/scolarite/${id}/`).then((r) => r.data);

/** controle : { valider, piecesRecues: ['CIN', ...], remarque } */
export const controlerDossier = (id, controle) => api.patch(`/scolarite/${id}/`, controle).then((r) => r.data);

export const telechargerRecu = (id, cne) => telechargerPdf(`/scolarite/${id}/recu/`, `recu-depot-${cne}.pdf`);
