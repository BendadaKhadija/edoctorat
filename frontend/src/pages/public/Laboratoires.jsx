import { useTranslation } from 'react-i18next';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';

import Alert from '../../components/Alert';
import Loader from '../../components/Loader';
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
                  {l.initial && <Chip label={l.initial} size="small" color="primary" sx={{ mb: 1 }} />}
                  <Typography variant="h6" gutterBottom>{l.nomLaboratoire}</Typography>
                  {l.description && (
                    <Typography variant="body2" color="text.secondary" gutterBottom>{l.description}</Typography>
                  )}
                  {l.directeur && <Typography variant="body2">Directeur : {l.directeur.prenom} {l.directeur.nom}</Typography>}
                  <Typography variant="body2">CED : {l.ced?.titre}</Typography>
                  {l.etablissement && <Typography variant="body2">Etablissement : {l.etablissement.nomEtablissement}</Typography>}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    </>
  );
}
