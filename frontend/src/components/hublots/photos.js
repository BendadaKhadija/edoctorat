import campus from '../../assets/photos/campus.jpg';
import etude from '../../assets/photos/etude.jpg';
import labo from '../../assets/photos/labo.jpg';
import usmba from '../../assets/photos/usmba.jpg';

const WIKIMEDIA = 'https://upload.wikimedia.org/wikipedia/commons/thumb/';

/** src : la photo ; cadrage : la partie a garder quand elle est coupee (object-position). */
export const PHOTOS = {
  usmba: { src: usmba, cadrage: '72% 50%' },
  campus: { src: campus, cadrage: '62% 50%' },
  etude: { src: etude, cadrage: '60% 50%' },
  labo: { src: labo, cadrage: '30% 50%' },
  // Bibliotheque Al Quaraouiyine, chargee depuis Wikimedia Commons (auteurs cites dans le pied de page).
  salle: {
    src: `${WIKIMEDIA}c/cf/Qarawiyine_library_reading_room_%28589089843%29_%28edited%29.jpg/1280px-Qarawiyine_library_reading_room_%28589089843%29_%28edited%29.jpg`,
    cadrage: '45% 50%',
  },
  nef: {
    src: `${WIKIMEDIA}6/6e/%D8%AC%D8%A7%D9%85%D8%B9%D8%A9_%D8%A7%D9%84%D9%82%D8%B1%D9%88%D9%8A%D9%8A%D9%86.jpeg/1280px-%D8%AC%D8%A7%D9%85%D8%B9%D8%A9_%D8%A7%D9%84%D9%82%D8%B1%D9%88%D9%8A%D9%8A%D9%86.jpeg`,
    cadrage: '50% 45%',
  },
};

export const CREDITS = [
  { auteur: 'Maureen, CC BY 2.0', lien: 'https://commons.wikimedia.org/wiki/File:Qarawiyine_library_reading_room_(589089843)_(edited).jpg' },
  { auteur: 'إيان, CC BY-SA 4.0', lien: 'https://commons.wikimedia.org/wiki/File:%D8%AC%D8%A7%D9%85%D8%B9%D8%A9_%D8%A7%D9%84%D9%82%D8%B1%D9%88%D9%8A%D9%8A%D9%86.jpeg' },
];

/**
 * Photos qui basculent sur l'accueil.
 * Pour en ajouter une : la mettre dans assets/photos, l'ajouter a PHOTOS et ici,
 * puis ecrire sa legende dans i18n/khadija.js (home.photos).
 */
export const DIAPORAMA = ['usmba', 'salle', 'campus', 'nef'];
