import { useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Icone } from './Icone';
import { mouvementReduit } from './mouvement';
import { DIAPORAMA, PHOTOS } from './photos';

// Place des hublots sur la limite entre le texte et la photo : [decalage px, hauteur %, taille px]
const PLACES = [[32, 18, 96], [-24, 41, 164], [56, 66, 112], [-56, 84, 84]];
const POINTS = [[-62, 24, 30], [74, 30, 20, true], [-84, 60, 18, true], [-70, 72, 38], [66, 86, 26]];

const image = (cle) => ({ src: PHOTOS[cle].src, style: { objectPosition: PHOTOS[cle].cadrage } });

/** Haut de l'accueil : le texte (children) et les photos, chacune s'ouvre en cercle depuis son hublot. */
export default function Diaporama({ children }) {
  const { t } = useTranslation();
  const [vue, setVue] = useState({ cle: DIAPORAMA[0], avant: null, tour: 0 });
  const [pretes, setPretes] = useState([]);   // photos chargees : on n'ouvre jamais un hublot vide
  const [absentes, setAbsentes] = useState([]); // photos introuvables (pas d'Internet) : hublot retire
  const [arret, setArret] = useState(false);
  const scene = useRef(null);
  const photo = useRef(null);
  const hublots = useRef({});

  const photos = DIAPORAMA.filter((cle) => !absentes.includes(cle));

  const montrer = (cle) => setVue((v) => ({ cle, avant: cle === v.cle ? v.avant : v.cle, tour: v.tour + 1 }));
  function avancer(pas) {
    const liste = photos.filter((cle) => cle === vue.cle || pretes.includes(cle));
    montrer(liste[(liste.indexOf(vue.cle) + pas + liste.length) % liste.length]);
  }

  useLayoutEffect(() => {
    const im = photo.current;
    if (!im.animate || mouvementReduit()) return;
    im.animate([{ scale: 1.09 }, { scale: 1 }], { duration: 7500, easing: 'ease-out' });
    if (!vue.avant) return; // premiere photo : deja la au chargement
    const s = scene.current.getBoundingClientRect();
    const h = hublots.current[vue.cle].getBoundingClientRect();
    const x = h.left + h.width / 2 - s.left;
    const y = h.top + h.height / 2 - s.top;
    const rayon = Math.hypot(Math.max(Math.abs(x), Math.abs(s.width - x)), Math.max(Math.abs(y), Math.abs(s.height - y)));
    im.animate(
      [{ clipPath: `circle(${h.width / 2 - 7}px at ${x}px ${y}px)` }, { clipPath: `circle(${rayon}px at ${x}px ${y}px)` }],
      { duration: 1150, easing: 'cubic-bezier(0.7, 0, 0.2, 1)' },
    );
  }, [vue.cle, vue.avant]);

  return (
    <>
      <section className={`hb-hero${arret ? ' hb-arret' : ''}`}>
        <div className="hb-mot">{children}</div>

        <div className="hb-scene" ref={scene}>
          {vue.avant && <img {...image(vue.avant)} alt="" />}
          <img key={vue.cle} ref={photo} {...image(vue.cle)} alt={t(`home.photos.${vue.cle}`)} />
        </div>

        <div className="hb-hublots">
          {photos.map((cle) => {
            const n = DIAPORAMA.indexOf(cle);
            const [x, y, taille] = PLACES[n % PLACES.length];
            const active = cle === vue.cle;
            return (
              <button key={cle} type="button" ref={(el) => { hublots.current[cle] = el; }}
                className={active ? 'hb-actif' : undefined} aria-current={active || undefined}
                aria-label={t('home.diaporama.voir', { photo: t(`home.photos.${cle}`) })}
                disabled={!active && !pretes.includes(cle)} onClick={() => montrer(cle)}
                style={{ '--l': `${x}px`, '--h': `${y}%`, '--t': `${taille}px`, '--d': `${0.2 + n * 0.12}s` }}>
                <img {...image(cle)} alt=""
                  onLoad={() => setPretes((l) => (l.includes(cle) ? l : [...l, cle]))}
                  onError={() => setAbsentes((l) => [...l, cle])} />
                {/* Le cercle bleu fait le tour en 6,5 s ; quand il a fini, on passe a la photo suivante. */}
                {active && (
                  <svg viewBox="0 0 100 100" aria-hidden="true">
                    <circle key={vue.tour} cx="50" cy="50" r="46.5" pathLength="1" onAnimationEnd={() => avancer(1)} />
                  </svg>
                )}
              </button>
            );
          })}
          {POINTS.map(([x, y, taille, bleu], n) => (
            <span key={`${x}-${y}`} aria-hidden="true" className={`hb-point${bleu ? ' hb-bleu' : ''}`}
              style={{ '--l': `${x}px`, '--h': `${y}%`, '--t': `${taille}px`, '--d': `${0.6 + n * 0.1}s` }} />
          ))}
        </div>
      </section>

      <div className="hb-bande hb-marge">
        <p>{t(`home.photos.${vue.cle}`)}</p>
        <button type="button" aria-label={t('home.diaporama.precedente')} onClick={() => avancer(-1)}><Icone nom="retour" /></button>
        <button type="button" className="hb-pause" aria-label={t(arret ? 'home.diaporama.relancer' : 'home.diaporama.pause')} onClick={() => setArret(!arret)}>
          <Icone key={String(arret)} nom={arret ? 'lecture' : 'pause'} />
        </button>
        <button type="button" aria-label={t('home.diaporama.suivante')} onClick={() => avancer(1)}><Icone nom="fleche" /></button>
      </div>
    </>
  );
}
