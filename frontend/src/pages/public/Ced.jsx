import { useTranslation } from 'react-i18next';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';

import Alert from '../../components/Alert';
import Loader from '../../components/Loader';
import { getFormations, getLaboratoires } from '../../api/publicApi';
import EnTete from './EnTete';
import usePublicData from './usePublicData';

/**
 * Regroupe formations et laboratoires par CED.
 * Il n'y a pas d'endpoint public pour les CED : on les retrouve dans les formations et les labos.
 */
async function chargerCeds() {
  const [formations, labos] = await Promise.all([getFormations(), getLaboratoires()]);
  const ceds = new Map();
  const ced = (ref) => {
    if (!ceds.has(ref.id)) ceds.set(ref.id, { ...ref, formations: [], labos: [] });
    return ceds.get(ref.id);
  };
  formations.filter((f) => f.ced).forEach((f) => ced(f.ced).formations.push(f));
  labos.filter((l) => l.ced).forEach((l) => ced(l.ced).labos.push(l));
  return [...ceds.values()].sort((a, b) => a.id - b.id);
}

/** /home/ced : les centres d'etudes doctorales. */
export default function Ced() {
  const { t } = useTranslation();
  const { donnees: ceds, chargement, erreur } = usePublicData(chargerCeds);

  return (
    <>
      <EnTete
        titre={t('home.Pole_doctorat', "Pole d'etudes doctorales")}
        sousTitre={t('home.pole_doctrales.ced', "Centres d'etudes doctorales")}
      />
      <Container maxWidth="lg">
        {chargement && <Loader />}
        {erreur && <Alert type="error" message={erreur} />}

        <Grid container spacing={3}>
          {ceds.map((c) => (
            <Grid key={c.id} size={{ xs: 12, md: 6 }}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>{c.titre}</Typography>
                  <Typography variant="subtitle2" color="primary">
                    Formations doctorales ({c.formations.length})
                  </Typography>
                  <ul>{c.formations.map((f) => <li key={f.id}>{f.titre}</li>)}</ul>
                  <Typography variant="subtitle2" color="primary">
                    Laboratoires ({c.labos.length})
                  </Typography>
                  <ul>{c.labos.map((l) => <li key={l.id}>{l.nomLaboratoire}</li>)}</ul>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    </>
  );
}
