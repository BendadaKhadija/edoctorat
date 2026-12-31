import { useTranslation } from 'react-i18next';

import { Rond } from '../../components/hublots/Icone';
import { getLaboratoires } from '../../api/publicApi';
import EnTete from './EnTete';
import PageListe from './PageListe';
import usePublicData from './usePublicData';

/** /home/laboratoires : GET /api/get_labo_candidat/ */
export default function Laboratoires() {
  const { t } = useTranslation();
  const { donnees: labos, chargement, erreur } = usePublicData(getLaboratoires);

  return (
    <>
      <EnTete titre={t('home.accueil.labos')} icone="fiole" photo="labo" />
      <PageListe chargement={chargement} erreur={erreur} vide={labos.length === 0}>
        <div className="hb-mur hb-mur-2 hb-arrive">
          {labos.map((l) => (
            <article key={l.id} className="hb-panneau">
              <div className="hb-sigle"><Rond nom="fiole" /><b>{l.initial}</b></div>
              <h2>{l.nomLaboratoire}</h2>
              {l.description && <p>{l.description}</p>}
              <p className="hb-bas">
                {l.directeur && <>{t('home.pages.directeur', { nom: `${l.directeur.prenom} ${l.directeur.nom}` })}<br /></>}
                {l.ced && <>{t('home.pages.ced', { ced: l.ced.titre })}<br /></>}
                {l.etablissement?.nomEtablissement}
              </p>
            </article>
          ))}
        </div>
      </PageListe>
    </>
  );
}
