import { createTheme } from '@mui/material/styles';

/** direction : 'ltr' (francais) ou 'rtl' (arabe) */
export default function creerTheme(direction = 'ltr') {
  return createTheme({
    direction,
    palette: {
      primary: { main: '#1A4D8F' },
      secondary: { main: '#C8102E' },
      background: { default: '#F4F6F8' },
    },
    typography: {
      fontFamily: '"Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      h5: { fontWeight: 600 },
      h6: { fontWeight: 600 },
    },
    shape: { borderRadius: 10 },
    components: {
      MuiButton: { defaultProps: { disableElevation: true } },
    },
  });
}