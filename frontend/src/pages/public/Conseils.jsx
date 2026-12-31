import { useTranslation } from 'react-i18next';

import { Rond } from '../../components/hublots/Icone';
import EnTete from './EnTete';

// L'icone de chaque conseil, dans l'ordre des textes home.conseils.titre1 a titre6.
const ICONES = ['bouclier', 'horloge', 'aide', 'coche', 'gens', 'cible'];

/** /home/conseils : 6 conseils aux futurs doctorants (textes dans i18n/fr.json et ar.json). */
export default function Conseils() {
  const { t } = useTranslation();
  return (
    <>
      <EnTete titre={t('home.conseils.conseils')} sousTitre={t('home.pages.conseils_texte')} icone="ampoule" photo="campus" />
      <section className="hb-section">
        <div className="hb-mur hb-arrive">
          {ICONES.map((icone, n) => (
            <article key={icone} className={`hb-panneau${n % 2 ? ' hb-nuit' : ''}`}>
              <Rond nom={icone} />
              <h2>{t(`home.conseils.titre${n + 1}`)}</h2>
              <p>{t(`home.conseils.text${n + 1}`).trim()}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
