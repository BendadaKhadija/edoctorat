import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import ScienceIcon from '@mui/icons-material/Science';
import SchoolIcon from '@mui/icons-material/School';
import EventIcon from '@mui/icons-material/Event';
import TipsAndUpdatesIcon from '@mui/icons-material/TipsAndUpdates';

/** /home : page d'accueil publique. */
export default function Accueil() {
  const { t } = useTranslation();

  const rubriques = [
    { to: '/home/ced', titre: t('home.pole_doctrales.ced', 'Centres d etudes doctorales'), icone: <AccountBalanceIcon /> },
    { to: '/home/formations', titre: t('home.welcome.formation', 'Formations doctorales'), icone: <SchoolIcon /> },
    { to: '/home/laboratoires', titre: t('home.laboratoire_recherche', 'Laboratoires de recherche'), icone: <ScienceIcon /> },
    { to: '/home/calendrier', titre: t('home.calendrier.calendrier', 'Calendrier'), icone: <EventIcon /> },
    { to: '/home/conseils', titre: t('home.conseils.conseils', 'Conseils'), icone: <TipsAndUpdatesIcon /> },
  ];

  return (
    <>
      <Box sx={{ bgcolor: 'primary.main', color: 'white', py: { xs: 6, md: 10 } }}>
        <Container maxWidth="lg">
          <Typography variant="overline" sx={{ opacity: 0.8 }}>
            {t('home.welcome.cycle', 'Cycle doctoral - USMBA')}
          </Typography>
          <Typography variant="h3" component="h1" gutterBottom>
            {t('home.welcome.doctorat', 'E-doctorat - USMBA')}
          </Typography>
          <Typography sx={{ maxWidth: 720, opacity: 0.9, mb: 4 }}>
            {t('home.description.description', 'Plateforme de gestion des candidatures au cycle doctoral.')}
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <Button component={RouterLink} to="/candidat/login" variant="contained" color="secondary" size="large">
              {t('home.welcome.candidater', 'Candidater')}
            </Button>
            <Button component={RouterLink} to="/connexion" variant="outlined" color="inherit" size="large">
              {t('home.welcome.connecter', 'Se connecter')}
            </Button>
          </Stack>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Grid container spacing={3}>
          {rubriques.map((r) => (
            <Grid key={r.to} size={{ xs: 12, sm: 6, md: 4 }}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardActionArea component={RouterLink} to={r.to} sx={{ height: '100%' }}>
                  <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ color: 'primary.main', display: 'flex' }}>{r.icone}</Box>
                    <Typography variant="h6">{r.titre}</Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    </>
  );
}
