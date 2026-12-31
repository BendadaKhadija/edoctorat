import { Points, Rond } from '../../components/hublots/Icone';
import { PHOTOS } from '../../components/hublots/photos';

const POINTS = [[61, 20, 34], [57, 62, 18, true], [61, 82, 24]];

/** Titre commun des pages publiques : la facade, une icone et la photo dans un grand hublot. */
export default function EnTete({ titre, sousTitre, icone, photo }) {
  return (
    <header className="hb-tete hb-facade hb-marge">
      <div className="hb-tete-texte">
        <Rond nom={icone} taille={84} />
        <div>
          <h1>{titre}</h1>
          {sousTitre && <p>{sousTitre}</p>}
        </div>
      </div>
      <div className="hb-tete-photo"><img src={PHOTOS[photo].src} alt="" style={{ objectPosition: PHOTOS[photo].cadrage }} /></div>
      <Points liste={POINTS} />
    </header>
  );
}
