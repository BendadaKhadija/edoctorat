const ICONES_FORMATIONS = ['fiole', 'livre', 'article', 'toque'];

/** Une icone par CED, la meme sur l'accueil et sur la page des formations. */
export const iconeFormation = (formation) => ICONES_FORMATIONS[(formation.ced?.id ?? 0) % ICONES_FORMATIONS.length];

const ICONES_ETAPES = [
  [/proposition/i, 'article'],
  [/candidature/i, 'envoyer'],
  [/entretien/i, 'table'],
  [/r[ée]sultat/i, 'coche'],
  [/inscription/i, 'inscrit'],
];

/** Icone d'une etape du calendrier, d'apres son nom ; une etape inconnue recoit le calendrier. */
export const iconeEtape = (action) => ICONES_ETAPES.find(([motif]) => motif.test(action))?.[1] ?? 'calendrier';
