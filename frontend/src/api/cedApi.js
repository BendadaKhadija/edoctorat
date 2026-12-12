import { page, telechargerPdf } from './telechargement';

export { messageErreur } from './axios';

// Listes du CED dont le professeur connecte est directeur
export const getSujetsCed = page('/get-ced-sujets/');
export const getCandidatsCed = page('/get-ced-candidats/');
export const getResultatsCed = page('/get-ced-resultats/');
export const getInscritsCed = page('/get-ced-inscrits/');

export const telechargerRapportCed = () =>
  telechargerPdf('/get-ced-rapport-inscription/', 'rapport-inscription-ced.pdf');
