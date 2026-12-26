const jour = (iso) => new Date(`${iso}T00:00`);
const texteDate = (iso) => jour(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
const pluriel = (n) => `${n} jour${n > 1 ? 's' : ''}`;

/** La periode d'inscription en clair : { nombre (dans l'etoile), titre, texte }. */
export default function resumePeriode(periode, maintenant = new Date()) {
  if (!periode) {
    return { nombre: '?', titre: "Aucune période d'inscription", texte: 'Le directeur de pôle doit la fixer dans le calendrier.' };
  }
  const aujourdHui = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate());
  const ecart = (iso) => Math.round((jour(iso) - aujourdHui) / 86400000);   // arrondi : changement d'heure
  const dates = `Période d'inscription : du ${texteDate(periode.dateDebut)} au ${texteDate(periode.dateFin)}.`;

  if (periode.ouverte) {
    const reste = ecart(periode.dateFin);
    return {
      nombre: reste > 0 ? `J-${reste}` : 'J',
      titre: reste > 0 ? `Encore ${pluriel(reste)} pour valider les dossiers` : 'Dernier jour pour valider les dossiers',
      texte: dates,
    };
  }
  const avant = ecart(periode.dateDebut);
  return avant > 0
    ? { nombre: `J-${avant}`, titre: `Les inscriptions ouvrent dans ${pluriel(avant)}`, texte: dates }
    : { nombre: 'Fin', titre: 'Les inscriptions sont terminées', texte: dates };
}
