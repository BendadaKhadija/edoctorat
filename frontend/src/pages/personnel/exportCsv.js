/** Une cellule CSV. Un texte qui commence par = + - @ serait exécuté comme une formule par Excel : on le neutralise. */
export function cellule(valeur) {
  const texte = String(valeur ?? '');
  const sure = typeof valeur !== 'number' && /^[=+\-@\t\r]/.test(texte) ? `'${texte}` : texte;
  return /[";\r\n]/.test(sure) ? `"${sure.replaceAll('"', '""')}"` : sure;
}

/** colonnes : [[titre, ligne => valeur]]. Point-virgule et BOM : Excel en français l'ouvre directement. */
export function versCsv(lignes, colonnes) {
  return `\uFEFF${[colonnes.map(([titre]) => titre), ...lignes.map((ligne) => colonnes.map(([, valeur]) => valeur(ligne)))]
    .map((ligne) => ligne.map(cellule).join(';')).join('\r\n')}`;
}

export function telechargerCsv(nom, lignes, colonnes) {
  const url = URL.createObjectURL(new Blob([versCsv(lignes, colonnes)], { type: 'text/csv;charset=utf-8' }));
  const lien = document.createElement('a');
  lien.href = url;
  lien.download = `${nom}.csv`;
  lien.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
