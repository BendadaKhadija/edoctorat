import { useEffect, useState } from 'react';

/**
 * Charge une liste paginee du backend ({ count, results }) et gere limit/offset.
 * chargerPage(limit, offset) : une fonction de src/api qui renvoie les donnees.
 *
 * Exemple :
 *   const liste = useListePaginee(getSujets);
 *   <DataTable lignes={liste.lignes} chargement={liste.chargement} ... />
 *   <Pagination count={liste.count} limit={liste.limit} offset={liste.offset} onChange={liste.changerPage} />
 */
export default function useListePaginee(chargerPage, limitInitial = 10) {
  const [lignes, setLignes] = useState([]);
  const [count, setCount] = useState(0);
  const [limit, setLimit] = useState(limitInitial);
  const [offset, setOffset] = useState(0);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let actif = true;
    chargerPage(limit, offset)
      .then((data) => {
        if (!actif) return;
        setLignes(data.results);
        setCount(data.count);
        setErreur('');
      })
      .catch(() => actif && setErreur('Impossible de charger les donnees.'))
      .finally(() => actif && setChargement(false));
    return () => {
      actif = false;
    };
  }, [chargerPage, limit, offset, version]);

  return {
    lignes,
    count,
    limit,
    offset,
    chargement,
    erreur,
    recharger: () => setVersion((v) => v + 1),
    changerPage: (nouveauLimit, nouvelOffset) => {
      setChargement(true);
      setLimit(nouveauLimit);
      setOffset(nouvelOffset);
    },
  };
}
