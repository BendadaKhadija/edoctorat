import { useEffect, useRef } from 'react';

const INTERVALLE = 30000;

/**
 * Rappelle actualiser() toutes les 30 secondes et au retour sur l'onglet, pour voir ce que les
 * autres espaces viennent de faire. Rien n'est demandé tant que l'onglet est caché.
 */
export default function useActualisation(actualiser) {
  const derniere = useRef(actualiser);
  useEffect(() => { derniere.current = actualiser; });

  useEffect(() => {
    const lancer = () => { if (!document.hidden) derniere.current(); };
    const minuteur = setInterval(lancer, INTERVALLE);
    document.addEventListener('visibilitychange', lancer);
    return () => {
      clearInterval(minuteur);
      document.removeEventListener('visibilitychange', lancer);
    };
  }, []);
}
