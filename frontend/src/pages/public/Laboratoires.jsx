import { useTranslation } from 'react-i18next';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import Alert from '../../components/Alert';
import Loader from '../../components/Loader';
import Etoile from '../../components/zellige/Etoile';
import { getLaboratoires } from '../../api/publicApi';
import EnTete from './EnTete';
import usePublicData from './usePublicData';

/** /home/laboratoires : GET /api/get_labo_candidat/ */
export default function Laboratoires() {
  const { t } = useTranslation();
  const { donnees: labos, chargement, erreur } = usePublicData(getLaboratoires);

  return (
    <>
      <EnTete titre={t('home.laboratoire_recherche', 'Laboratoires de recherche')} />
      <Container maxWidth="lg">
        {chargement && <Loader />}
        {erreur && <Alert type="error" message={erreur} />}
        {!chargement && !erreur && labos.length === 0 && <Typography>Aucun laboratoire.</Typography>}

        <Grid container spacing={3}>
          {labos.map((l) => (
            <Grid key={l.id} size={{ xs: 12, md: 6 }}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardContent>
                  <Stack direction="row" spacing={2} sx={{ alignItems: 'center', mb: 1.5 }}>
                    <Etoile taille={76} fond="success.main">{l.initial}</Etoile>
                    <Typography variant="h6">{l.nomLaboratoire}</Typography>
                  </Stack>
                  {l.description && (
                    <Typography variant="body2" color="text.secondary" gutterBottom>{l.description}</Typography>
                  )}
                  {l.directeur && <Typography variant="body2">Directeur : {l.directeur.prenom} {l.directeur.nom}</Typography>}
                  <Typography variant="body2">CED : {l.ced?.titre}</Typography>
                  {l.etablissement && <Typography variant="body2">Établissement : {l.etablissement.nomEtablissement}</Typography>}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    </>
  );
}
