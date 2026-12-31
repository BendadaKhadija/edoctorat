import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Rond } from '../../components/hublots/Icone';
import { getCalendrier } from '../../api/publicApi';
import EnTete from './EnTete';
import PageListe from './PageListe';
import usePublicData from './usePublicData';
import { iconeEtape } from './icones';

const JOUR = 24 * 60 * 60 * 1000;
const aujourdhuiLocal = () => new Date().toLocaleDateString('en-CA'); // AAAA-MM-JJ, heure locale

/** 'en_cours', 'a_venir' ou 'termine' selon la date du jour (format AAAA-MM-JJ). */
function etatDe(etape, jour) {
  if (jour < etape.dateDebut) return 'a_venir';
  return jour > etape.dateFin ? 'termine' : 'en_cours';
}

/** /home/calendrier : GET /api/get-calendrier/, une frise pour les candidats et une pour les professeurs. */
export default function Calendrier() {
  const { t, i18n } = useTranslation();
  const { donnees: etapes, chargement, erreur } = usePublicData(getCalendrier);
  const [jour] = useState(aujourdhuiLocal);

  const arabe = i18n.language.startsWith('ar');
  const formater = (iso) => new Date(`${iso}T00:00`).toLocaleDateString(arabe ? 'ar-MA' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

  // Les deux frises ont la meme echelle : du premier debut a la derniere fin.
  const debut = Math.min(...etapes.map((e) => Date.parse(e.dateDebut)));
  const duree = Math.max(...etapes.map((e) => Date.parse(e.dateFin))) + JOUR - debut;
  const place = (iso, plus = 0) => ((Date.parse(iso) + plus - debut) / duree) * 100;
  const aujourdhui = place(jour);

  const frises = [
    { pour: 'candidat', titre: t('home.calendrier.calendrier-doctorant') },
    { pour: 'professeur', titre: t('home.calendrier.calendrier-prof') },
  ];

  return (
    <>
      <EnTete titre={t('home.calendrier.calendrier')} icone="calendrier" photo="campus" />
      <PageListe chargement={chargement} erreur={erreur} vide={etapes.length === 0}>
        {frises.map((frise) => (
          <div key={frise.pour} className="hb-frise">
            <h2>{frise.titre}</h2>
            <ol>
              {etapes.filter((e) => e.pour === frise.pour).map((e, n) => {
                const etat = etatDe(e, jour);
                const gauche = place(e.dateDebut);
                return (
                  <li key={e.id} className={`hb-${etat}`} style={{ '--n': n }}>
                    <Rond nom={iconeEtape(e.action)} taille={52} />
                    <div>
                      <h3>{(arabe && e.actionAr) || e.action}</h3>
                      <p>{formater(e.dateDebut)} – {formater(e.dateFin)}</p>
                      <p className="hb-frise-etat">{t(`candidat.tableau.etat_${etat}`)}</p>
                    </div>
                    <div className="hb-rail" aria-hidden="true">
                      <span style={{ insetInlineStart: `${gauche}%`, width: `${place(e.dateFin, JOUR) - gauche}%` }} />
                      {aujourdhui >= 0 && aujourdhui <= 100 && <i style={{ insetInlineStart: `${aujourdhui}%` }} />}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
        {aujourdhui >= 0 && aujourdhui <= 100 && <p>{t('home.pages.trait_rouge')}</p>}
      </PageListe>
    </>
  );
}
