import { useTranslation } from 'react-i18next';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

export default function Profil() {
  const { t } = useTranslation();

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        {t('candidat.profil', 'Mon profil')}
      </Typography>
      <Typography color="text.secondary">
        {t('candidat.pages.profil_vide', 'Le recapitulatif viendra ici.')}
      </Typography>
    </Paper>
  );
}