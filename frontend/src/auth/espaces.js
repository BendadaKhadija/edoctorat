/** Les espaces du personnel : role (groupe de la base) -> premiere page et nom affiche. */
export const ESPACES = {
  professeur: { chemin: '/professeur', nom: 'Professeur' },
  directeur_labo: { chemin: '/directeur-labo', nom: 'Directeur de laboratoire' },
  directeur_ced: { chemin: '/ced/sujets', nom: 'Directeur de CED' },
  directeur_pole: { chemin: '/pole/sujets', nom: 'Directeur de pôle' },
  coordonnateur_formation: { chemin: '/coordonnateur/inscrits', nom: 'Coordonnateur de formation' },
  directeur_scolarite: { chemin: '/scolarite/tableau-de-bord', nom: 'Scolarité' },
};

/** Les espaces ouverts a un utilisateur, dans l'ordre ci-dessus. */
export const espacesDe = (roles = []) =>
  Object.entries(ESPACES)
    .filter(([role]) => roles.includes(role))
    .map(([role, espace]) => ({ role, ...espace }));
