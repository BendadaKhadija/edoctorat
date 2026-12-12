import { StrictMode, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { useTranslation } from 'react-i18next';

import './i18n';
import creerTheme from './theme';
import App from './App.jsx';
import './index.css';

function Racine() {
  const { i18n } = useTranslation();
  const direction = i18n.language.startsWith('ar') ? 'rtl' : 'ltr';

  // Le theme est reconstruit a chaque changement de langue.
  const theme = useMemo(() => creerTheme(direction), [direction]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ThemeProvider>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Racine />
  </StrictMode>
);