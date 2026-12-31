import { useEffect, useState } from 'react';

const DUREE = 900;

/** Fait monter un nombre de 0 à sa valeur ; tout autre contenu est rendu tel quel. */
export default function useCompteur(valeur) {
  const anime = Number.isInteger(valeur) && valeur > 0
    && typeof window.matchMedia === 'function'
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [avancement, setAvancement] = useState(0);

  useEffect(() => {
    if (!anime) return undefined;
    let image;
    let debut;
    const avancer = (temps) => {
      debut ??= temps;
      const part = Math.min(1, (temps - debut) / DUREE);
      setAvancement(1 - (1 - part) ** 3);
      if (part < 1) image = requestAnimationFrame(avancer);
    };
    image = requestAnimationFrame(avancer);
    // Onglet en arrière-plan : aucune image n'est dessinée, on affiche quand même la vraie valeur
    const secours = setTimeout(() => setAvancement(1), DUREE + 300);
    return () => {
      cancelAnimationFrame(image);
      clearTimeout(secours);
    };
  }, [anime, valeur]);

  return anime ? Math.round(valeur * avancement) : valeur;
}
