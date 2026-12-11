import { createTheme } from '@mui/material/styles';

// Charte graphique eDoctorat - USMBA
const theme = createTheme({
  palette: {
    primary: { main: '#1A4D8F' },     // bleu USMBA
    secondary: { main: '#C8102E' },   // rouge marocain
    background: { default: '#F4F6F8' },
  },
  typography: {
    fontFamily: '"Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
    },
  },
});

export default theme;