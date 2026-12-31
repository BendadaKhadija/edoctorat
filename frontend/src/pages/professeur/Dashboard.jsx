import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import api, { messageErreur } from '../../api/axios';
import Alert from '../../components/Alert';
import Loader from '../../components/Loader';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AssignmentIndOutlinedIcon from '@mui/icons-material/AssignmentIndOutlined';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import EventNoteOutlinedIcon from '@mui/icons-material/EventNoteOutlined';
import FolderOpenOutlinedIcon from '@mui/icons-material/FolderOpenOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import HowToRegOutlinedIcon from '@mui/icons-material/HowToRegOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import NotificationsOutlinedIcon from '@mui/icons-material/NotificationsOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { PageProfesseur } from './PageProfesseur';

function Statistique({ titre, valeur, icone }) {
  return (
    <Card
      variant="outlined"
      sx={{
        height: '100%',
        transition: 'border-color 160ms ease, transform 160ms ease',
        '&:hover': { borderColor: 'primary.light', transform: 'translateY(-2px)' },
      }}
    >
      <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
          <Box>
            <Typography variant="body2" color="text.secondary">{titre}</Typography>
            <Typography
              variant="h4"
              fontWeight={750}
              color="primary.main"
              sx={{ mt: 1, fontSize: { xs: '1.65rem', sm: '1.9rem' }, overflowWrap: 'anywhere' }}
            >
              {valeur}
            </Typography>
          </Box>
          <Box
            aria-hidden="true"
            sx={{
              display: 'grid',
              placeItems: 'center',
              width: 46,
              height: 46,
              flexShrink: 0,
              color: 'primary.main',
              bgcolor: 'action.hover',
              borderRadius: '50%',
            }}
          >
            {icone}
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}

const accesRapide = [
  {
    titre: 'Mes sujets',
    description: 'Consulter les sujets associés à votre compte.',
    chemin: '/professeur/sujets',
    icone: <MenuBookOutlinedIcon />,
  },
  {
    titre: 'Mes candidats',
    description: 'Accéder aux candidats rattachés à vos sujets.',
    chemin: '/professeur/candidats',
    icone: <GroupsOutlinedIcon />,
  },
  {
    titre: 'Mes commissions',
    description: 'Parcourir les commissions et sujets traités.',
    chemin: '/professeur/commissions',
    icone: <EventNoteOutlinedIcon />,
  },
  {
    titre: 'Évaluations des candidats',
    description: 'Préparer les évaluations des commissions.',
    chemin: '/professeur/evaluations',
    icone: <AssessmentOutlinedIcon />,
  },
  {
    titre: 'Mes inscriptions',
    description: 'Consulter les inscriptions liées aux sujets.',
    chemin: '/professeur/inscriptions',
    icone: <HowToRegOutlinedIcon />,
  },
  {
    titre: 'Dossiers candidats',
    description: 'Accéder aux dossiers associés à vos commissions.',
    chemin: '/professeur/dossiers-candidats',
    icone: <FolderOpenOutlinedIcon />,
  },
  {
    titre: 'Notifications',
    description: 'Consulter les informations qui vous sont destinées.',
    chemin: '/professeur/notifications',
    icone: <NotificationsOutlinedIcon />,
  },
];

export default function Dashboard() {
  const [professeur, setProfesseur] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    let actif = true;

    api.get('/get-user-info/')
      .then(({ data }) => {
        if (actif) setProfesseur(data);
      })
      .catch((cause) => {
        if (actif) setErreur(messageErreur(cause, 'Impossible de charger les informations du professeur.'));
      })
      .finally(() => {
        if (actif) setChargement(false);
      });

    return () => {
      actif = false;
    };
  }, []);

  const nom = [professeur?.prenom, professeur?.nom].filter(Boolean).join(' ');
  const statistiques = professeur?.misc;

  return (
    <PageProfesseur
      icone={<DashboardOutlinedIcon />}
      titre={nom ? `Bienvenue, ${nom}` : 'Tableau de bord'}
      description="Votre espace de suivi et d'accès aux outils du professeur."
    >
      {chargement ? (
        <Box sx={{ py: 4 }}><Loader /></Box>
      ) : (
        <>
          <Alert type="error" message={erreur} />
          {!erreur && (
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
              <Alert
                type="info"
                message="Les sujets, candidats, commissions, évaluations et inscriptions utilisent les API Professeur. Les convocations sont des notifications dans l’application, sans envoi d’e-mail. La consultation de notifications personnelles n’a pas encore d’API Professeur."
              />
            </Stack>
          )}

          {professeur && (
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 4 }}>
                <Statistique
                  titre="Sujets proposés"
                  valeur={statistiques?.nombreProposer ?? 'N/D'}
                  icone={<MenuBookOutlinedIcon />}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <Statistique
                  titre="Encadrements"
                  valeur={statistiques?.nombreEncadrer ?? 'N/D'}
                  icone={<AssignmentIndOutlinedIcon />}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <Statistique
                  titre="Grade"
                  valeur={statistiques?.grade || 'Non renseigné'}
                  icone={<SchoolOutlinedIcon />}
                />
              </Grid>
            </Grid>
          )}

          <Box>
            <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
              Accès rapide
            </Typography>
            <Grid container spacing={2}>
              {accesRapide.map((item) => (
                <Grid key={item.chemin} size={{ xs: 12, sm: 6, lg: 4 }}>
                  <Card
                    variant="outlined"
                    sx={{
                      height: '100%',
                      transition: 'border-color 160ms ease, box-shadow 160ms ease',
                      '&:hover': { borderColor: 'primary.light', boxShadow: 2 },
                    }}
                  >
                    <CardContent sx={{ display: 'flex', flexDirection: 'column', minHeight: 188, p: 2.25 }}>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Box
                          aria-hidden="true"
                          sx={{
                            display: 'grid',
                            placeItems: 'center',
                            width: 40,
                            height: 40,
                            flexShrink: 0,
                            borderRadius: 1.75,
                            color: 'primary.main',
                            bgcolor: 'action.hover',
                          }}
                        >
                          {item.icone}
                        </Box>
                        <Typography variant="subtitle1" fontWeight={700}>
                          {item.titre}
                        </Typography>
                      </Stack>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5, flexGrow: 1 }}>
                        {item.description}
                      </Typography>
                      <Button
                        component={Link}
                        to={item.chemin}
                        size="small"
                        endIcon={<ArrowForwardIcon />}
                        sx={{ mt: 1, alignSelf: 'flex-start' }}
                      >
                        Ouvrir la rubrique
                      </Button>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        </>
      )}
    </PageProfesseur>
  );
}
