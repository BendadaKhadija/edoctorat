import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Stepper from '@mui/material/Stepper';
import Typography from '@mui/material/Typography';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';

const etapes = [
  'Commission',
  'Sujet',
  'Candidats',
  'Sélection entretien',
  'Évaluation & décision',
  'Procès-verbal',
];

export default function CommissionProgress({ etapeActive }) {
  const theme = useTheme();
  const mobile = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 } }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        justifyContent="space-between"
        alignItems={{ sm: 'center' }}
      >
        <Stack spacing={0.5}>
          <Typography variant="h6" fontWeight={700}>
            Parcours de la commission
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Les étapes restent manuelles; aucune sélection n’est calculée automatiquement.
          </Typography>
        </Stack>
        <Chip
          icon={<InfoOutlinedIcon />}
          label="Données en attente du backend"
          color="warning"
          variant="outlined"
        />
      </Stack>

      <Stepper
        activeStep={etapeActive}
        orientation={mobile ? 'vertical' : 'horizontal'}
        alternativeLabel={!mobile}
        aria-label="Étapes du parcours de commission"
        sx={{ mt: 3 }}
      >
        {etapes.map((etape) => (
          <Step key={etape} completed={false}>
            <StepLabel>{etape}</StepLabel>
          </Step>
        ))}
      </Stepper>
    </Paper>
  );
}
