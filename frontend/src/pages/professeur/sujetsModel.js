const nom = (professeur) => [professeur?.prenom, professeur?.nom].filter(Boolean).join(' ');

export const texteSujet = (sujet) => [
  sujet.titre, sujet.description, nom(sujet.professeur), nom(sujet.coDirecteur), sujet.formationDoctorale?.titre,
].join(' ');

export const filtreFormation = { cle: 'formation', libelle: 'Formation doctorale', valeur: (s) => s.formationDoctorale?.titre };
export const filtreProfesseur = { cle: 'professeur', libelle: 'Professeur', valeur: (s) => nom(s.professeur) };
export const filtrePublication = { cle: 'statut', libelle: 'Statut', valeur: (s) => (s.publier ? 'Publié' : 'Non publié') };
