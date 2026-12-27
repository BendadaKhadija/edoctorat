import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import fr from './fr.json';
import ar from './ar.json';
import { complements } from './complements';
import { textesP2 } from './khadija';

const langueInitiale = localStorage.getItem('langue') || 'fr';

// Fusionne les clefs des JSON avec nos complements.
function fusionner(base, ajouts) {
  const resultat = { ...base };
  for (const cle of Object.keys(ajouts)) {
    const valeur = ajouts[cle];
    resultat[cle] =
      valeur && typeof valeur === 'object' && !Array.isArray(valeur)
        ? fusionner(base[cle] || {}, valeur)
        : valeur;
  }
  return resultat;
}

function appliquerDirection(langue) {
  document.documentElement.lang = langue;
  document.documentElement.dir = langue === 'ar' ? 'rtl' : 'ltr';
}

i18n.use(initReactI18next).init({
  resources: {
    fr: { translation: fusionner(fusionner(fr, complements.fr), textesP2.fr) },
    ar: { translation: fusionner(fusionner(ar, complements.ar), textesP2.ar) },
  },
  lng: langueInitiale,
  fallbackLng: 'fr',
  interpolation: { escapeValue: false },
});

appliquerDirection(langueInitiale);

i18n.on('languageChanged', (langue) => {
  localStorage.setItem('langue', langue);
  appliquerDirection(langue);
});

export default i18n;