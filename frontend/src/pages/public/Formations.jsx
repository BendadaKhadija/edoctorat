import { useTranslation } from 'react-i18next';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';

import Alert from '../../components/Alert';
import Loader from '../../components/Loader';
import { getFormations } from '../../api/publicApi';
import EnTete from './EnTete';
import usePublicData from './usePublicData';

/** /home/formations : GET /api/formation-doctorale/ */
export default function Formations() {
  const { t } = useTranslation();
  const { donnees: formations, chargement, erreur } = usePublicData(getFormations);

  return (
    <>
      <EnTete titre={t('home.welcome.formation', 'Formations doctorales')} />
      <Container maxWidth="lg">
        {chargement && <Loader />}
        {erreur && <Alert type="error" message={erreur} />}
        {!chargement && !erreur && formations.length === 0 && <Typography>Aucune formation.</Typography>}

        <Grid container spacing={3}>
          {formations.map((f) => (
            <Grid key={f.id} size={{ xs: 12, md: 6 }}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                {f.pathImage && <CardMedia component="img" height="140" image={f.pathImage} alt={f.titre} />}
                <CardContent>
                  <Chip label={f.initiale} size="small" color="primary" sx={{ mb: 1 }} />
                  <Typography variant="h6" gutterBottom>{f.titre}</Typography>
                  {f.axeDeRecherche && (
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Axes de recherche : {f.axeDeRecherche}
                    </Typography>
                  )}
                  <Typography variant="body2">CED : {f.ced?.titre}</Typography>
                  {f.etablissement && <Typography variant="body2">Etablissement : {f.etablissement.nomEtablissement}</Typography>}
                  {f.dateAccreditation && <Typography variant="body2">Accreditation : {f.dateAccreditation}</Typography>}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    </>
  );
}
