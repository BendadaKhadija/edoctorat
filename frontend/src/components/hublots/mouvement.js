/** true si l'utilisateur a demande moins d'animations dans son systeme. */
export const mouvementReduit = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
