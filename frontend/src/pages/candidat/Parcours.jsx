import { useTranslation } from 'react-i18next';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

export default function Parcours() {
  const { t } = useTranslation();

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        {t('candidat.parcours.parcours', 'Mon parcours')}
      </Typography>
      <Typography color="text.secondary">
        {t('candidat.pages.parcours_vide', 'Les diplomes viendront ici.')}
      </Typography>
    </Paper>
  );
}