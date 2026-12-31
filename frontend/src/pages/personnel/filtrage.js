const normaliser = (texte) => String(texte ?? '')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Recherche sans accents ni majuscules, puis filtres exacts ('' = tous). */
export function filtrer(lignes, { recherche = '', texte = () => '', filtres = [], choix = {} }) {
  const mots = normaliser(recherche).split(/\s+/).filter(Boolean);
  return lignes.filter((ligne) => {
    const contenu = normaliser(texte(ligne));
    return mots.every((mot) => contenu.includes(mot))
      && filtres.every(({ cle, valeur }) => !choix[cle] || valeur(ligne) === choix[cle]);
  });
}

/** Les valeurs présentes dans les données, triées, sans doublon. */
export const optionsDe = (lignes, valeur) => [...new Set(lignes.map(valeur).filter(Boolean))]
  .sort((a, b) => a.localeCompare(b, 'fr'));
