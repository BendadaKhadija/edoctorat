const jour = (iso) => new Date(`${iso}T00:00`);

/** Date en francais ou en arabe. '2026-12-26' -> 26/12/2026 ; avec long = true -> 26 decembre 2026. */
export function formaterDate(iso, langue, long = false) {
  if (!iso) return '-';
  const options = long ? { day: 'numeric', month: 'long', year: 'numeric' } : undefined;
  return jour(iso).toLocaleDateString(langue.startsWith('ar') ? 'ar-MA' : 'fr-FR', options);
}

/** Nombre de jours entre aujourd'hui et la date (arrondi a cause du changement d'heure). */
export function joursAvant(iso, maintenant = new Date()) {
  const aujourdHui = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate());
  return Math.round((jour(iso) - aujourdHui) / 86400000);
}
