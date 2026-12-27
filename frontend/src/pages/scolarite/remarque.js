import { textesP2 } from '../../i18n/khadija';

const DEBUT = 'Manque : ';                          // ecrit par le backend (ScolariteService)
const PIECES = Object.entries(textesP2.fr.scolarite.pieces);

/** Un dossier deja vu au guichet, mais incomplet. */
export const estIncomplet = (remarque) => Boolean(remarque?.startsWith(DEBUT));

/** La base garde la remarque en francais : on traduit la liste des pieces, pas la note libre. */
export function traduireRemarque(remarque, t) {
  if (!estIncomplet(remarque)) return remarque ?? '';
  const texte = PIECES.reduce((r, [code, libelle]) => r.replace(libelle, t(`scolarite.pieces.${code}`)), remarque.slice(DEBUT.length));
  return `${t('scolarite.manque')} : ${texte}`;
}
