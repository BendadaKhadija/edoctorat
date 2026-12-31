import { useTranslation } from 'react-i18next';

import { Rond } from '../../components/hublots/Icone';
import { getFormations } from '../../api/publicApi';
import EnTete from './EnTete';
import PageListe from './PageListe';
import usePublicData from './usePublicData';
import { iconeFormation } from './icones';

/** /home/formations : GET /api/formation-doctorale/ */
export default function Formations() {
  const { t, i18n } = useTranslation();
  const { donnees: formations, chargement, erreur } = usePublicData(getFormations);
  const langue = i18n.language.startsWith('ar') ? 'ar-MA' : 'fr-FR';

  return (
    <>
      <EnTete titre={t('home.welcome.formation')} icone="livre" photo="etude" />
      <PageListe chargement={chargement} erreur={erreur} vide={formations.length === 0}>
        <div className="hb-mur hb-mur-2 hb-arrive">
          {formations.map((f) => (
            <article key={f.id} className="hb-panneau">
              <div className="hb-sigle"><Rond nom={iconeFormation(f)} /><b>{f.initiale}</b></div>
              {f.pathImage && <img className="hb-image" src={f.pathImage} alt="" />}
              <h2>{f.titre}</h2>
              {f.axeDeRecherche && <p>{t('home.pages.axes', { axes: f.axeDeRecherche })}</p>}
              <p className="hb-bas">
                {f.ced && <>{t('home.pages.ced', { ced: f.ced.titre })}<br /></>}
                {f.etablissement && <>{f.etablissement.nomEtablissement}<br /></>}
                {f.dateAccreditation && t('home.pages.accreditation', { date: new Date(`${f.dateAccreditation}T00:00`).toLocaleDateString(langue) })}
              </p>
            </article>
          ))}
        </div>
      </PageListe>
    </>
  );
}
