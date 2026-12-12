import { useTranslation } from 'react-i18next';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

export default function Notifications() {
  const { t } = useTranslation();

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        {t('candidat.notifications', 'Mes notifications')}
      </Typography>
      <Typography color="text.secondary">
        {t('candidat.pages.notifications_vide', 'Les convocations viendront ici.')}
      </Typography>
    </Paper>
  );
}