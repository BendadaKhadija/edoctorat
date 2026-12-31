// Retenu dans ce navigateur, séparément pour chaque compte et chaque espace.
const cle = (espace) => {
  const email = JSON.parse(localStorage.getItem('edoc_utilisateur') ?? '{}')?.email ?? '';
  return `edoc_candidatures_vues:${espace}:${email}`;
};

export function lireVues(espace) {
  try {
    return JSON.parse(localStorage.getItem(cle(espace)));
  } catch {
    return null;
  }
}

export function marquerVues(espace, candidatures) {
  try {
    localStorage.setItem(cle(espace), JSON.stringify(candidatures.map((c) => c.id)));
  } catch {
    // stockage refusé par le navigateur : les alertes resteront simplement affichées
  }
}
