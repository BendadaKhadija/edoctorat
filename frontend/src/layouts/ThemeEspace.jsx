import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import GlobalStyles from '@mui/material/GlobalStyles';
import { ThemeProvider, useTheme } from '@mui/material/styles';

import creerTheme, { COULEUR_ESPACE } from '../theme';

/** Donne à chaque espace sa couleur : boutons, menu, bandeau, tableaux et graphiques. */
export default function ThemeEspace({ children }) {
  const { direction } = useTheme();
  const espace = useLocation().pathname.split('/')[1];
  const couleur = COULEUR_ESPACE[espace];
  const theme = useMemo(() => creerTheme(direction, couleur), [direction, couleur]);

  if (!couleur) return children;
  return (
    <ThemeProvider theme={theme}>
      {/* Variables de hublots.css, posées à la racine pour atteindre aussi le menu du téléphone */}
      <GlobalStyles
        styles={{
          ':root': {
            '--hb-bleu': couleur,
            '--hb-clair': `color-mix(in srgb, ${couleur} 10%, white)`,
            '--hb-gris': `color-mix(in srgb, ${couleur} 26%, #e9eef2)`,
            '--hb-joint': `color-mix(in srgb, ${couleur} 38%, #dfe6ec)`,
          },
          '.hb-menu .active .MuiListItemIcon-root, .hb-menu .Mui-selected .MuiListItemIcon-root': {
            boxShadow: `0 0 0 5px color-mix(in srgb, ${couleur} 18%, transparent) !important`,
          },
        }}
      />
      {children}
    </ThemeProvider>
  );
}
