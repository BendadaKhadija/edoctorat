import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Rond } from '../../components/hublots/Icone';
import { getCalendrier } from '../../api/publicApi';
import usePublicData from './usePublicData';

const aujourdhuiLocal = () => new Date().toLocaleDateString('en-CA'); // AAAA-MM-JJ, heure locale

// L'icone est choisie d'apres le nom de l'etape ; une etape inconnue recoit le calendrier.
const ICONES = [
  [/proposition/i, 'article'],
  [/candidature/i, 'envoyer'],
  [/entretien/i, 'table'],
  [/r[ée]sultat/i, 'coche'],
  [/inscription/i, 'inscrit'],
];
const iconeDe = (action) => ICONES.find(([motif]) => motif.test(action))?.[1] ?? 'calendrier';

/** Les etapes du calendrier du pole : un hublot par etape, celles en cours sont remplies. */
export default function EtapesConcours() {
  const { t, i18n } = useTranslation();
  const { donnees } = usePublicData(getCalendrier);
  const [jour] = useState(aujourdhuiLocal);

  if (donnees.length === 0) return null; // pas de calendrier : la page reste complete sans cette bande

  const etapes = [...donnees].sort((a, b) => a.dateDebut.localeCompare(b.dateDebut) || a.dateFin.localeCompare(b.dateFin));
  const arabe = i18n.language.startsWith('ar');
  const court = (iso) => new Date(`${iso}T00:00`).toLocaleDateString(arabe ? 'ar-MA' : 'fr-FR', { day: 'numeric', month: 'long' });

  return (
    <section className="hb-section">
      <h2>{t('home.accueil.etapes')}</h2>
      <ol className="hb-etapes" style={{ '--k': etapes.length }}>
        {etapes.map((e, n) => {
          const enCours = jour >= e.dateDebut && jour <= e.dateFin;
          const etat = enCours ? 'hb-en-cours' : jour > e.dateFin ? 'hb-passee' : undefined;
          return (
            <li key={e.id} className={etat} style={{ '--n': n }}>
              <Rond nom={iconeDe(e.action)} taille={100} />
              <div>
                <h3>{(arabe && e.actionAr) || e.action}</h3>
                <p>{court(e.dateDebut)} – {court(e.dateFin)}</p>
                {enCours && <span className="hb-etat">{t('home.accueil.en_cours')}</span>}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
