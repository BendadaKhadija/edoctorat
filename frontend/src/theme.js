import { alpha, createTheme } from '@mui/material/styles';

/**
 * Couleurs du projet : le bleu de la facade de l'USMBA, le rouge du logo,
 * plus le vert et le safran des zelliges de Fes.
 * Dans les espaces, ThemeEspace remplace le bleu par la couleur de l'espace.
 * Le bleu est aussi dans components/hublots/hublots.css (--hb-bleu).
 */
export const COULEURS = {
  cobalt: '#2B3D9E',
  cobaltFonce: '#1E2B73',
  cobaltClair: '#4B63D1',
  ciel: '#9CC2F2',
  rouge: '#D9001B',
  vert: '#0C7A5E',
  safran: '#F2B12B',
  email: '#FFFFFF',
  encre: '#101B33',
};

/** Les émaux de Fès : une couleur par espace. Le texte blanc y reste lisible (contraste d'au moins 4,5). */
export const EMAUX = {
  cobalt: '#2B3D9E',
  emeraude: '#0C7A5E',
  terre: '#B4481E',
  aubergine: '#6B2D7B',
  petrole: '#0B6E8A',
  grenat: '#A31F45',
  ocre: '#7A5B00',
};
export const COULEUR_ESPACE = {
  professeur: EMAUX.cobalt,
  'directeur-labo': EMAUX.emeraude,
  candidat: EMAUX.terre,
  pole: EMAUX.aubergine,
  ced: EMAUX.petrole,
  coordonnateur: EMAUX.grenat,
  scolarite: EMAUX.ocre,
};

/** direction : 'ltr' (francais) ou 'rtl' (arabe) */
export default function creerTheme(direction = 'ltr', accent = COULEURS.cobalt) {
  return createTheme({
    direction,
    palette: {
      primary: accent === COULEURS.cobalt
        ? { main: COULEURS.cobalt, dark: COULEURS.cobaltFonce, light: COULEURS.cobaltClair }
        : { main: accent },
      secondary: { main: COULEURS.rouge },
      success: { main: COULEURS.vert },
      background: { default: '#F5F7F6' },
      text: { primary: COULEURS.encre, secondary: '#4C5870' },
      divider: '#DCE2EA',
    },
    typography: {
      // Alexandria contient les lettres latines et arabes : une seule police pour les deux langues.
      fontFamily: '"Alexandria Variable", "Segoe UI", Tahoma, sans-serif',
      h3: { fontWeight: 700, lineHeight: 1.1 },
      h4: { fontWeight: 700, lineHeight: 1.15 },
      h5: { fontWeight: 650 },
      h6: { fontWeight: 600 },
      button: { textTransform: 'none', fontWeight: 600 },
    },
    shape: { borderRadius: 10 },
    components: {
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: { root: { borderRadius: 24 } },
      },
      MuiPaper: { styleOverrides: { outlined: { borderColor: '#DCE2EA' } } },
      MuiTableHead: {
        styleOverrides: { root: { backgroundColor: alpha(accent, 0.06) } },
      },
      MuiTableCell: {
        styleOverrides: { head: { color: accent, fontWeight: 650, borderBottom: `2px solid ${accent}` } },
      },
    },
  });
}
