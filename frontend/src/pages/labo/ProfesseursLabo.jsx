import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { getEquipeLabo } from '../../api/laboApi';
import { urlMedia } from '../personnel/photo';
import useListe from '../personnel/useListe';
import PageLabo from './PageLabo';
import '../personnel/espace.css';

export default function ProfesseursLabo() {
  const { lignes, chargement, erreur } = useListe(getEquipeLabo, 'Impossible de charger les professeurs du laboratoire.');

  return (
    <PageLabo
      icone={<SchoolOutlinedIcon />}
      titre="Professeurs du laboratoire"
      description="Les membres du laboratoire, leur spécialité et leur activité d’encadrement."
    >
      {erreur && <Alert severity="error">{erreur}</Alert>}
      {!chargement && !erreur && !lignes.length && <Alert severity="info">Aucun professeur n’est rattaché au laboratoire.</Alert>}
      <Grid container spacing={2}>
        {chargement && [1, 2, 3].map((n) => <Grid key={n} size={{ xs: 12, sm: 6, lg: 4 }}><Skeleton variant="rounded" height={190} /></Grid>)}
        {lignes.map((professeur, n) => (
          <Grid key={professeur.id} size={{ xs: 12, sm: 6, lg: 4 }}>
            <Card variant="outlined" className="es-carte" style={{ '--n': n }} sx={{ p: 2.5, height: '100%' }}>
              <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                <Avatar src={urlMedia(professeur.pathPhoto)} alt="" sx={{ width: 60, height: 60, bgcolor: 'primary.main' }}>{professeur.nom?.charAt(0)}</Avatar>
                <Box sx={{ minWidth: 0 }}>
                  <Typography component="h2" sx={{ fontWeight: 700 }}>{[professeur.prenom, professeur.nom].filter(Boolean).join(' ')}</Typography>
                  <Typography variant="body2" color="text.secondary">{professeur.specialite || 'Spécialité non renseignée'}</Typography>
                </Box>
              </Stack>
              <Stack direction="row" spacing={1} useFlexGap sx={{ mt: 1.5, flexWrap: 'wrap' }}>
                {professeur.grade && <Chip size="small" variant="outlined" label={professeur.grade} />}
                {professeur.directeur && <Chip size="small" color="primary" label="Directeur du laboratoire" />}
              </Stack>
              <Stack component="dl" direction="row" sx={{ m: 0, mt: 2, justifyContent: 'space-between' }}>
                {[['Sujets', professeur.sujets], ['Commissions', professeur.commissions], ['Doctorants', professeur.doctorants]].map(([libelle, nombre]) => (
                  <Stack key={libelle} sx={{ flexDirection: 'column-reverse' }}>
                    <Typography component="dt" variant="caption" color="text.secondary">{libelle}</Typography>
                    <Typography component="dd" variant="h6" sx={{ m: 0 }}>{nombre}</Typography>
                  </Stack>
                ))}
              </Stack>
            </Card>
          </Grid>
        ))}
      </Grid>
    </PageLabo>
  );
}
