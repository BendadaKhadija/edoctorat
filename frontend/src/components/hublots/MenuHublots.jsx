import { Points } from './Icone';
import './hublots.css';

const POINTS = [[18, 70, 54], [46, 34, 26, true], [66, 76, 34, true], [84, 36, 44], [30, 16, 14]];

/**
 * Habille le contenu d'un menu lateral : chaque icone est dans un hublot, celui de la page active est bleu.
 * Commun aux trois gabarits (DashboardLayout, LayoutProfesseur, LayoutDirecteurLabo).
 */
export default function MenuHublots({ children }) {
  return (
    <div className="hb-menu">
      <div className="hb-menu-contenu">{children}</div>
      <div className="hb-menu-deco hb-facade" aria-hidden="true"><Points liste={POINTS} /></div>
    </div>
  );
}
