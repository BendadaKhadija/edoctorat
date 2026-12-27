import { StrictMode, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import createCache from '@emotion/cache';
import { CacheProvider } from '@emotion/react';
import rtlPlugin from '@mui/stylis-plugin-rtl';
import { prefixer } from 'stylis';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { useTranslation } from 'react-i18next';

import './i18n';
import creerTheme from './theme';
import App from './App.jsx';
import AuthProvider from './auth/AuthProvider';
import './index.css';

// En arabe, le plugin retourne tous les styles (left <-> right, marges, coins arrondis).
const caches = {
  ltr: createCache({ key: 'mui' }),
  rtl: createCache({ key: 'mui-rtl', stylisPlugins: [prefixer, rtlPlugin] }),
};

function Racine() {
  const { i18n } = useTranslation();
  const direction = i18n.language.startsWith('ar') ? 'rtl' : 'ltr';
  const theme = useMemo(() => creerTheme(direction), [direction]);

  return (
    <CacheProvider value={caches[direction]}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AuthProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </CacheProvider>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Racine />
  </StrictMode>
);