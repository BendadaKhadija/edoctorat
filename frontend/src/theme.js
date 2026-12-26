import { alpha, createTheme } from '@mui/material/styles';

/**
 * Couleurs du projet : le bleu et le rouge du logo USMBA,
 * plus le vert et le safran des zelliges de Fes.
 */
export const COULEURS = {
  cobalt: '#003D8F',
  cobaltFonce: '#002C6B',
  cobaltClair: '#2F6BC9',
  ciel: '#9CC2F2',
  rouge: '#D9001B',
  vert: '#0C7A5E',
  safran: '#F2B12B',
  email: '#FFFFFF',
  encre: '#101B33',
};

/** direction : 'ltr' (francais) ou 'rtl' (arabe) */
export default function creerTheme(direction = 'ltr') {
  return createTheme({
    direction,
    palette: {
      primary: { main: COULEURS.cobalt, dark: COULEURS.cobaltFonce, light: COULEURS.cobaltClair },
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
      MuiButton: { defaultProps: { disableElevation: true } },
      MuiPaper: { styleOverrides: { outlined: { borderColor: '#DCE2EA' } } },
      MuiTableHead: {
        styleOverrides: { root: { backgroundColor: alpha(COULEURS.cobalt, 0.07) } },
      },
      MuiTableCell: {
        styleOverrides: { head: { color: COULEURS.cobalt, fontWeight: 650, borderBottomColor: COULEURS.cobalt } },
      },
    },
  });
}
