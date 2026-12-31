/**
 * Le calcul des echeances du tableau de bord, sorti de la page pour etre testable.
 * Les dates sont des chaines AAAA-MM-JJ : on les compare directement, sans fuseau horaire.
 */

/** 'a_venir' | 'en_cours' | 'termine' */
export function etatEtape(etape, jour) {
  if (jour < etape.dateDebut) return 'a_venir';
  if (jour > etape.dateFin) return 'termine';
  return 'en_cours';
}

/** Nombre de jours entiers entre deux dates AAAA-MM-JJ (negatif si jusqua est passe). */
export function joursEntre(depuis, jusqua) {
  const UN_JOUR = 24 * 60 * 60 * 1000;
  return Math.round((Date.parse(jusqua) - Date.parse(depuis)) / UN_JOUR);
}

/**
 * Jours restants a afficher : jusqu a la fin si l etape est en cours,
 * jusqu au debut si elle est a venir, rien si elle est terminee.
 */
export function joursAAfficher(etape, jour) {
  const etat = etatEtape(etape, jour);
  if (etat === 'en_cours') return joursEntre(jour, etape.dateFin);
  if (etat === 'a_venir') return joursEntre(jour, etape.dateDebut);
  return null;
}

/**
 * Singulier ou pluriel choisi a la main : i18next demande six formes en arabe
 * (zero, one, two, few, many, other), ce qui est inutile ici.
 */
export function cleDelai(etat, jours) {
  const base = etat === 'en_cours' ? 'candidat.tableau.jours_restants' : 'candidat.tableau.jours_avant';
  return jours === 1 ? `${base}_un` : base;
}

const RANG = { en_cours: 0, a_venir: 1, termine: 2 };

/** Les etapes du candidat seulement : en cours d abord, puis a venir, puis terminees. */
export function etapesDuCandidat(etapes, jour) {
  return (etapes ?? [])
    .filter((e) => e.pour === 'candidat')
    .slice()
    .sort((a, b) => RANG[etatEtape(a, jour)] - RANG[etatEtape(b, jour)]
      || a.dateDebut.localeCompare(b.dateDebut));
}
