import { useTranslation } from 'react-i18next';

import Alert from '../../components/Alert';
import Loader from '../../components/Loader';

/** Corps d'une page publique : chargement, erreur, liste vide, sinon le contenu. */
export default function PageListe({ chargement, erreur, vide, children }) {
  const { t } = useTranslation();
  return (
    <section className="hb-section">
      {chargement && <Loader />}
      {erreur && <Alert type="error" message={erreur} />}
      {!chargement && !erreur && (vide ? <p>{t('home.pages.vide')}</p> : children)}
    </section>
  );
}
