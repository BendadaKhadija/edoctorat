import { Link, useParams } from 'react-router-dom';

import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Stepper from '@mui/material/Stepper';
import Typography from '@mui/material/Typography';

import DataTable from '../../components/DataTable';
import Loader from '../../components/Loader';
import { dateCourte } from './alertes';
import { BadgeDecision } from './Badge';
import { colonneCandidat } from './colonnes';
import { etapesSujet } from './etapesSujet';
import useListe from './useListe';

const nom = (p) => [p?.prenom, p?.nom].filter(Boolean).join(' ') || '—';

/**
 * Page d'un sujet, de la proposition à l'inscription du doctorant.
 * api : { sujets, candidats, commissions, inscriptions } de l'espace ; base : début de ses adresses.
 */
export default function DetailSujet({ Page, api, base, pv }) {
  const { sujetId } = useParams();
  const id = Number(sujetId);
  const sujets = useListe(api.sujets, 'Impossible de charger le sujet.');
  const candidats = useListe(api.candidats, 'Impossible de charger les candidats.');
  const commissions = useListe(api.commissions, 'Impossible de charger les commissions.');
  const inscriptions = useListe(api.inscriptions, 'Impossible de charger les inscriptions.');

  const sujet = sujets.lignes.find((s) => s.id === id);
  const candidatures = candidats.lignes.filter((c) => c.sujet?.id === id);
  const passages = commissions.lignes.filter((c) => c.sujets?.some((s) => s.id === id));
  const inscription = inscriptions.lignes.find((i) => i.sujet?.id === id);
  const chargement = [sujets, candidats, commissions, inscriptions].some((liste) => liste.chargement);
  const erreur = [sujets, candidats, commissions, inscriptions].find((liste) => liste.erreur)?.erreur;
  const etapes = sujet ? etapesSujet({ sujet, candidatures, commissions: passages, inscription }) : [];

  return (
    <Page
      icone={<MenuBookOutlinedIcon />}
      titre={sujet?.titre ?? 'Sujet de thèse'}
      description={sujet?.formationDoctorale?.titre}
      actions={<Button component={Link} to={`${base}/sujets`}>Retour aux sujets</Button>}
    >
      {erreur && <Alert severity="error">{erreur}</Alert>}
      {chargement && <Loader />}
      {!chargement && !erreur && !sujet && <Alert severity="info">Ce sujet n’existe pas ou ne fait pas partie de votre espace.</Alert>}
      {!chargement && sujet && (
        <>
          <Paper variant="outlined" sx={{ p: 3, overflowX: 'auto' }}>
            <Stepper alternativeLabel sx={{ minWidth: 640 }}>
              {etapes.map(({ titre, detail, faite }) => (
                <Step key={titre} completed={faite} active={faite}>
                  <StepLabel optional={<Typography variant="caption" color="text.secondary" component="p" sx={{ textAlign: 'center' }}>{detail}</Typography>}>{titre}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </Paper>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 7 }}>
              <Paper variant="outlined" sx={{ p: 3, height: '100%' }}>
                <Typography component="h2" variant="h6" gutterBottom>Présentation</Typography>
                <Typography sx={{ maxWidth: '65ch', lineHeight: 1.7, whiteSpace: 'pre-line' }}>{sujet.description || 'Aucune description.'}</Typography>
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, md: 5 }}>
              <Paper variant="outlined" sx={{ p: 3, height: '100%' }}>
                <Typography component="h2" variant="h6" gutterBottom>Encadrement</Typography>
                <Typography>Directeur : <strong>{nom(sujet.professeur)}</strong></Typography>
                <Typography>Co-directeur : <strong>{nom(sujet.coDirecteur)}</strong></Typography>
                {passages.map((c) => (
                  <Box key={c.id} sx={{ mt: 2 }}>
                    <Typography sx={{ fontWeight: 650 }}>Commission du {dateCourte(c.dateCommission)} à {c.heure?.slice(0, 5)}</Typography>
                    <Typography variant="body2" color="text.secondary">{c.lieu}</Typography>
                    <Typography variant="body2">{(c.professeurs || []).map(nom).join(', ')}</Typography>
                  </Box>
                ))}
                {pv && passages.length > 0 && <Box sx={{ mt: 2 }}>{pv(id)}</Box>}
              </Paper>
            </Grid>
          </Grid>
          <Box>
            <Stack direction="row" sx={{ mb: 1.5 }}><Typography component="h2" variant="h6">Candidats ({candidatures.length})</Typography></Stack>
            <DataTable
              colonnes={[
                colonneCandidat,
                { cle: 'decision', libelle: 'Statut', rendu: (c) => <BadgeDecision decision={c.resultat?.decision} /> },
                { cle: 'dossier', libelle: 'Dossier', rendu: (c) => <Button component={Link} to={`${base}/candidats/${c.candidat?.id}`} size="small">Consulter</Button> },
              ]}
              lignes={candidatures}
              messageVide="Aucune candidature pour ce sujet."
            />
          </Box>
        </>
      )}
    </Page>
  );
}
