import { dateCourte } from './alertes';

const pluriel = (nombre, mot) => `${nombre} ${mot}${nombre > 1 ? 's' : ''}`;

/** Où en est un sujet : cinq étapes, chacune faite ou non, avec une précision. */
export function etapesSujet({ sujet, candidatures, commissions, inscription }) {
  const decides = candidatures.filter((c) => c.resultat?.decision).length;
  const derniere = [...commissions].sort((a, b) => b.dateCommission.localeCompare(a.dateCommission))[0];
  return [
    { titre: 'Publication', faite: Boolean(sujet.publier), detail: sujet.publier ? 'Publié par le pôle' : 'En attente du pôle' },
    { titre: 'Candidatures', faite: candidatures.length > 0, detail: candidatures.length ? pluriel(candidatures.length, 'candidat') : 'Aucune' },
    { titre: 'Commission', faite: Boolean(derniere), detail: derniere ? dateCourte(derniere.dateCommission) : 'À planifier' },
    { titre: 'Décisions', faite: candidatures.length > 0 && decides === candidatures.length, detail: `${decides} sur ${candidatures.length}` },
    { titre: 'Inscription', faite: Boolean(inscription?.valider), detail: inscription ? (inscription.valider ? 'Doctorant inscrit' : 'Dossier en attente') : 'Pas encore' },
  ];
}
