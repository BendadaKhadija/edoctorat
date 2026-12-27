import { formaterDate, joursAvant } from './dates';

/** La periode d'inscription en clair : { nombre (dans l'etoile), titre, texte }. */
export default function resumePeriode(periode, t, langue, maintenant = new Date()) {
  const p = (cle, valeurs) => t(`scolarite.periode.${cle}`, valeurs);
  if (!periode) return { nombre: '?', titre: p('aucune'), texte: p('aucune_texte') };

  const texte = p('dates', {
    debut: formaterDate(periode.dateDebut, langue, true),
    fin: formaterDate(periode.dateFin, langue, true),
  });
  if (periode.ouverte) {
    const reste = joursAvant(periode.dateFin, maintenant);
    return reste > 0
      ? { nombre: p('compte', { n: reste }), titre: p('reste', { count: reste }), texte }
      : { nombre: p('jour_j'), titre: p('dernier'), texte };
  }
  const avant = joursAvant(periode.dateDebut, maintenant);
  return avant > 0
    ? { nombre: p('compte', { n: avant }), titre: p('ouvre', { count: avant }), texte }
    : { nombre: p('fin'), titre: p('terminee'), texte };
}
