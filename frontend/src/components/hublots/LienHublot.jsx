import { useLayoutEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { mouvementReduit } from './mouvement';
import './hublots.css';

/**
 * Lien entre l'accueil et la connexion : la nouvelle page s'ouvre en cercle depuis l'endroit du clic.
 * Si le navigateur ne connait pas startViewTransition, c'est un lien normal.
 */
export default function LienHublot({ to, state, ...autres }) {
  const navigate = useNavigate();
  const pageRemplacee = useRef(null);

  // Ce lien disparait quand la nouvelle page est affichee : le navigateur peut alors lancer l'animation.
  useLayoutEffect(() => () => pageRemplacee.current?.(), []);

  function ouvrir(e) {
    const clicSimple = e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey;
    if (!clicSimple || !document.startViewTransition || mouvementReduit()) return;
    e.preventDefault();
    const bouton = e.currentTarget.getBoundingClientRect();
    const racine = document.documentElement;
    // Au clavier il n'y a pas de position de souris : on part du centre du lien.
    racine.style.setProperty('--hb-x', `${e.detail ? e.clientX : bouton.left + bouton.width / 2}px`);
    racine.style.setProperty('--hb-y', `${e.detail ? e.clientY : bouton.top + bouton.height / 2}px`);
    document.startViewTransition(() => new Promise((fin) => {
      pageRemplacee.current = fin;
      setTimeout(fin, 800); // securite : ne jamais bloquer l'ecran
      navigate(to, { state });
      window.scrollTo(0, 0);
    }));
  }

  return <Link to={to} state={state} onClick={ouvrir} {...autres} />;
}
