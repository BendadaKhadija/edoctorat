/** '2025-01-05' -> '2024-2025' : l'année universitaire commence en septembre. */
export function anneeUniversitaire(date) {
  const [annee, mois] = date.split('-').map(Number);
  const debut = mois >= 9 ? annee : annee - 1;
  return `${debut}-${debut + 1}`;
}

/** Compte les lignes par libellé : [{ libelle, nombre }]. */
export function compterPar(lignes, libelle) {
  const nombres = new Map();
  lignes.forEach((ligne) => {
    const cle = libelle(ligne);
    if (cle) nombres.set(cle, (nombres.get(cle) ?? 0) + 1);
  });
  return [...nombres].map(([cle, nombre]) => ({ libelle: cle, nombre }));
}

/** Les plus grands d'abord ; au-delà de max, le reste est regroupé dans « Autres ». */
export function classer(donnees, max = 6) {
  const triees = [...donnees].sort((a, b) => b.nombre - a.nombre || a.libelle.localeCompare(b.libelle, 'fr'));
  if (triees.length <= max) return triees;
  const reste = triees.slice(max - 1);
  return [...triees.slice(0, max - 1), {
    libelle: `Autres (${reste.length})`,
    nombre: reste.reduce((somme, { nombre }) => somme + nombre, 0),
  }];
}

const jourLocal = (date) => new Date(`${date}T00:00:00`);

/** État d'une période du calendrier à une date donnée : avancement de 0 à 1 et jours restants. */
export function etatPeriode({ dateDebut, dateFin }, maintenant = new Date()) {
  const jour = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate());
  const [debut, fin] = [jourLocal(dateDebut), jourLocal(dateFin)];
  const ecart = (a, b) => Math.round((b - a) / 86400000);
  if (jour < debut) return { etat: 'a_venir', avancement: 0, jours: ecart(jour, debut) };
  if (jour > fin) return { etat: 'terminee', avancement: 1, jours: 0 };
  return { etat: 'ouverte', avancement: ecart(debut, jour) / Math.max(1, ecart(debut, fin)), jours: ecart(jour, fin) };
}

/** Les semaines (du lundi au dimanche) qui couvrent un mois : [[ '2027-01-01', ... x7 ], ...]. mois : 0 à 11. */
export function semainesDuMois(annee, mois) {
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const decalage = (new Date(annee, mois, 1).getDay() + 6) % 7;
  const semaines = [];
  for (let debut = 1 - decalage; debut <= new Date(annee, mois + 1, 0).getDate(); debut += 7) {
    semaines.push(Array.from({ length: 7 }, (_, n) => iso(new Date(annee, mois, debut + n))));
  }
  return semaines;
}
