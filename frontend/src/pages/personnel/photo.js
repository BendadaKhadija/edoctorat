import { API_URL } from '../../api/axios';

/** Adresse affichable d'un fichier enregistré par le backend (pathPhoto, pathCv...). */
export const urlMedia = (chemin) => (chemin ? `${API_URL}/media/${chemin}` : undefined);
