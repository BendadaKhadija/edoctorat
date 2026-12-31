import { useLocation } from 'react-router-dom';

import { Points } from './Icone';
import { PHOTOS } from './photos';
import './hublots.css';

const POINTS = [[64, 26, 26], [61, 72, 16, true], [67, 88, 20]];
const PHOTOS_ESPACES = ['usmba', 'etude', 'labo', 'campus'];

/**
 * Bandeau en haut d'un espace : la facade, l'icone de la page ouverte et sa photo dans un hublot.
 * menu : le menu de l'espace [{ chemin, icone, aussi? }], aussi : autres adresses de la meme page. Le titre de la page reste dans la page.
 */
export default function BandeauEspace({ espace, personne, menu }) {
  const { pathname } = useLocation();
  const active = Math.max(0, menu.findIndex(({ chemin, aussi = [] }) => [chemin, ...aussi].some((debut) => pathname.startsWith(debut))));
  const photo = PHOTOS[PHOTOS_ESPACES[active % PHOTOS_ESPACES.length]];

  return (
    <div className="hb-tete hb-tete-espace hb-facade">
      <div className="hb-tete-texte">
        <span key={active} className="hb-rond" style={{ '--t': '68px' }} aria-hidden="true">{menu[active].icone}</span>
        <div>
          <p className="hb-tete-nom">{espace}</p>
          {personne && <p>{personne}</p>}
        </div>
      </div>
      <div key={photo.src} className="hb-tete-photo"><img src={photo.src} alt="" style={{ objectPosition: photo.cadrage }} /></div>
      <Points liste={POINTS} />
    </div>
  );
}
