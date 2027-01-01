import { useCallback, useEffect, useState } from 'react';

import { messageErreur } from '../../api/axios';
import { chargerToutesLesPages } from '../professeur/pagination';

/**
 * Charge toutes les pages d'une API {count, results}.
 * charger(limit, offset, signal) doit être une fonction stable (importée d'un fichier api).
 */
export default function useListe(charger, messageEchec) {
  const [lignes, setLignes] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  const [version, setVersion] = useState(0);
  const recharger = useCallback(() => setVersion((valeur) => valeur + 1), []);

  useEffect(() => {
    const controleur = new AbortController();
    let actif = true;
    chargerToutesLesPages(charger, controleur.signal)
      .then((resultat) => {
        if (!actif) return;
        setLignes(resultat);
        setErreur('');
      })
      .catch((cause) => {
        if (!actif || cause?.code === 'ERR_CANCELED') return;
        setLignes([]);
        setErreur(messageErreur(cause, messageEchec));
      })
      .finally(() => {
        if (actif) setChargement(false);
      });
    return () => {
      actif = false;
      controleur.abort();
    };
  }, [charger, messageEchec, version]);

  return { lignes, setLignes, chargement, erreur, setErreur, recharger };
}
