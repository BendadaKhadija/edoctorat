import { useTranslation } from 'react-i18next';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';

import EnTete from './EnTete';

/** /home/conseils : 6 conseils aux futurs doctorants (textes dans i18n/fr.json et ar.json). */
export default function Conseils() {
  const { t } = useTranslation();
  const numeros = [1, 2, 3, 4, 5, 6];

  return (
    <>
      <EnTete titre={t('home.conseils.conseils', 'Conseils')} />
      <Container maxWidth="lg">
        <Grid container spacing={3}>
          {numeros.map((n) => (
            <Grid key={n} size={{ xs: 12, md: 6 }}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardContent>
                  <Typography variant="h6" color="primary" gutterBottom>
                    {n}. {t(`home.conseils.titre${n}`)}
                  </Typography>
                  <Typography variant="body2">{t(`home.conseils.text${n}`).trim()}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    </>
  );
}
