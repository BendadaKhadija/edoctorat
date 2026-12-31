const nom = (p) => [p?.prenom, p?.nom].filter(Boolean).join(' ');

/** Ce que la recherche rapide propose : les sujets, puis chaque candidat une seule fois. */
export function contenusRecherche(base, sujets, candidatures) {
  const candidats = new Map(candidatures.filter((c) => c.candidat).map(({ candidat }) => [candidat.id, candidat]));
  return [
    ...sujets.map((sujet) => ({ groupe: 'Sujets', libelle: sujet.titre, detail: nom(sujet.professeur), chemin: `${base}/sujets/${sujet.id}` })),
    ...[...candidats.values()].map((candidat) => ({ groupe: 'Candidats', libelle: nom(candidat), detail: candidat.cne, chemin: `${base}/candidats/${candidat.id}` })),
  ];
}
