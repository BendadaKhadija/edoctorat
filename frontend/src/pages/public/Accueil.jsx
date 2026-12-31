import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import Bouton from '../../components/hublots/Bouton';
import Diaporama from '../../components/hublots/Diaporama';
import LienHublot from '../../components/hublots/LienHublot';
import { Icone, Rond } from '../../components/hublots/Icone';
import { PHOTOS } from '../../components/hublots/photos';
import { getFormations, getLaboratoires } from '../../api/publicApi';
import EtapesConcours from './EtapesConcours';
import usePublicData from './usePublicData';

const ICONES_FORMATIONS = ['fiole', 'livre', 'article', 'toque'];

async function chargerAccueil() {
  const [formations, labos] = await Promise.all([getFormations(), getLaboratoires()]);
  const ceds = new Set([...formations, ...labos].map((x) => x.ced?.id).filter(Boolean));
  return { formations, nbCeds: ceds.size, nbLabos: labos.length };
}

/** Deux formations par CED, six au maximum, pour montrer tous les domaines. */
function apercu(formations) {
  const vues = {};
  return formations.filter((f) => {
    const ced = f.ced?.id ?? 0;
    vues[ced] = (vues[ced] ?? 0) + 1;
    return vues[ced] <= 2;
  }).slice(0, 6);
}

/** Une photo ronde, son icone et le nombre d'elements. */
function Rubrique({ to, photo, icone, nombre, titre }) {
  return (
    <RouterLink to={to}>
      <figure>
        <span><img src={PHOTOS[photo].src} alt="" loading="lazy" style={{ objectPosition: PHOTOS[photo].cadrage }} /></span>
        <Rond nom={icone} taille={66} />
      </figure>
      <h3>{nombre > 0 && `${nombre} `}{titre}</h3>
    </RouterLink>
  );
}

/** /home : page d'accueil publique. */
export default function Accueil() {
  const { t } = useTranslation();
  const { donnees } = usePublicData(chargerAccueil);
  const formations = apercu(donnees.formations ?? []);

  return (
    <>
      <Diaporama>
        <h1>{t('home.accueil.titre')}</h1>
        <p>{t('home.accueil.texte')}</p>
        <div className="hb-boutons">
          <Bouton component={LienHublot} to="/candidat/login" variant="contained" endIcon={<Icone nom="fleche" />}>
            {t('home.welcome.candidater')}
          </Bouton>
          <Bouton component={LienHublot} to="/connexion" variant="outlined">{t('home.accueil.personnel')}</Bouton>
        </div>
      </Diaporama>

      <EtapesConcours />

      {formations.length > 0 && (
        <section className="hb-section hb-facade">
          <div className="hb-entete">
            <h2>{t('home.accueil.domaines')}</h2>
            <Bouton component={RouterLink} to="/home/formations" variant="contained" endIcon={<Icone nom="fleche" />}>
              {t('home.accueil.toutes_formations')}
            </Bouton>
          </div>
          <div className="hb-mur hb-arrive">
            {formations.map((f) => (
              <RouterLink key={f.id} to="/home/formations" className="hb-panneau">
                <Rond nom={ICONES_FORMATIONS[(f.ced?.id ?? 0) % ICONES_FORMATIONS.length]} />
                <h3>{f.titre}</h3>
                {f.axeDeRecherche && <p>{f.axeDeRecherche}</p>}
                {f.etablissement && <p className="hb-bas">{f.etablissement.nomEtablissement}</p>}
              </RouterLink>
            ))}
          </div>
        </section>
      )}

      <section className="hb-section">
        <h2>{t('home.accueil.decouvrir')}</h2>
        <div className="hb-decouvrir hb-arrive">
          <Rubrique to="/home/formations" photo="etude" icone="livre" nombre={donnees.formations?.length} titre={t('home.welcome.formation')} />
          <Rubrique to="/home/laboratoires" photo="labo" icone="fiole" nombre={donnees.nbLabos} titre={t('home.accueil.labos')} />
          <Rubrique to="/home/ced" photo="usmba" icone="batiment" nombre={donnees.nbCeds} titre={t('home.accueil.ced')} />
          <Rubrique to="/home/conseils" photo="campus" icone="ampoule" titre={t('home.conseils.conseils')} />
        </div>
      </section>
    </>
  );
}
