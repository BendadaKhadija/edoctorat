export async function chargerToutesLesPages(charger, signal, limite = 50) {
  const resultats = [];
  let offset = 0;
  let total = Infinity;

  while (offset < total) {
    const page = await charger(limite, offset, signal);
    const elements = Array.isArray(page?.results) ? page.results : [];
    resultats.push(...elements);
    if (elements.length === 0 || !Number.isFinite(page?.count)) break;
    offset += elements.length;
    total = page.count;
  }

  return resultats;
}
