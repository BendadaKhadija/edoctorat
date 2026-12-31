import { useTranslation } from 'react-i18next';

import { Icone, Rond } from '../../components/hublots/Icone';
import { getFormations, getLaboratoires } from '../../api/publicApi';
import EnTete from './EnTete';
import PageListe from './PageListe';
import usePublicData from './usePublicData';

/**
 * Regroupe formations et laboratoires par CED.
 * Il n'y a pas d'endpoint public pour les CED : on les retrouve dans les formations et les labos.
 */
async function chargerCeds() {
  const [formations, labos] = await Promise.all([getFormations(), getLaboratoires()]);
  const ceds = new Map();
  const ced = (ref) => {
    if (!ceds.has(ref.id)) ceds.set(ref.id, { ...ref, formations: [], labos: [] });
    return ceds.get(ref.id);
  };
  formations.filter((f) => f.ced).forEach((f) => ced(f.ced).formations.push(f));
  labos.filter((l) => l.ced).forEach((l) => ced(l.ced).labos.push(l));
  return [...ceds.values()].sort((a, b) => a.id - b.id);
}

/** /home/ced : les centres d'etudes doctorales. */
export default function Ced() {
  const { t } = useTranslation();
  const { donnees: ceds, chargement, erreur } = usePublicData(chargerCeds);

  return (
    <>
      <EnTete titre={t('home.accueil.ced')} icone="batiment" photo="usmba" />
      <PageListe chargement={chargement} erreur={erreur} vide={ceds.length === 0}>
        <div className="hb-mur hb-arrive">
          {ceds.map((c) => (
            <article key={c.id} className="hb-panneau">
              <Rond nom="batiment" />
              <h2>{c.titre}</h2>
              <h3><Icone nom="livre" />{t('home.pages.formations', { n: c.formations.length })}</h3>
              <ul>{c.formations.map((f) => <li key={f.id}>{f.titre}</li>)}</ul>
              <h3><Icone nom="fiole" />{t('home.pages.laboratoires', { n: c.labos.length })}</h3>
              <ul>{c.labos.map((l) => <li key={l.id}>{l.nomLaboratoire}</li>)}</ul>
            </article>
          ))}
        </div>
      </PageListe>
    </>
  );
}
