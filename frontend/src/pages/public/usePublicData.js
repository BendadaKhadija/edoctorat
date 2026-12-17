import { useEffect, useState } from 'react';

import { messageErreur } from '../../api/axios';

/** Charge des donnees publiques : { donnees, chargement, erreur }. */
export default function usePublicData(charger) {
  const [etat, setEtat] = useState({ donnees: [], chargement: true, erreur: null });

  useEffect(() => {
    let actif = true; // evite de modifier l'etat si on a quitte la page
    charger()
      .then((donnees) => actif && setEtat({ donnees, chargement: false, erreur: null }))
      .catch((e) => actif && setEtat({
        donnees: [], chargement: false, erreur: messageErreur(e, 'Impossible de charger les donnees.'),
      }));
    return () => { actif = false; };
  }, [charger]);

  return etat;
}
