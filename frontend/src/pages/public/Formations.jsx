import { useTranslation } from 'react-i18next';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import Alert from '../../components/Alert';
import Loader from '../../components/Loader';
import Etoile from '../../components/zellige/Etoile';
import { getFormations } from '../../api/publicApi';
import EnTete from './EnTete';
import usePublicData from './usePublicData';

// Une couleur par CED.
const TEINTES = ['primary.main', 'success.main', 'secondary.main', 'primary.light'];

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
                  <Stack direction="row" spacing={2} sx={{ alignItems: 'center', mb: 1.5 }}>
                    <Etoile taille={76} fond={TEINTES[(f.ced?.id ?? 0) % TEINTES.length]}>{f.initiale}</Etoile>
                    <Typography variant="h6">{f.titre}</Typography>
                  </Stack>
                  {f.axeDeRecherche && (
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Axes de recherche : {f.axeDeRecherche}
                    </Typography>
                  )}
                  <Typography variant="body2">CED : {f.ced?.titre}</Typography>
                  {f.etablissement && <Typography variant="body2">Établissement : {f.etablissement.nomEtablissement}</Typography>}
                  {f.dateAccreditation && <Typography variant="body2">Accréditation : {new Date(`${f.dateAccreditation}T00:00`).toLocaleDateString('fr-FR')}</Typography>}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    </>
  );
}
