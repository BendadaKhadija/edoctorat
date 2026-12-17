import Alert from '../../components/Alert';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import FilterListOutlinedIcon from '@mui/icons-material/FilterListOutlined';
import HourglassTopOutlinedIcon from '@mui/icons-material/HourglassTopOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';

export function PageProfesseur({ titre, description, icone, children }) {
  return (
    <Stack spacing={{ xs: 2, md: 3 }}>
      <Paper
        component="header"
        variant="outlined"
        sx={{
          p: { xs: 2, sm: 2.5, md: 3 },
          borderLeft: { xs: 0, sm: 4 },
          borderLeftColor: { sm: 'primary.main' },
        }}
      >
        <Stack direction="row" spacing={{ xs: 1.5, sm: 2 }} alignItems="center">
          <Box
            aria-hidden="true"
            sx={(theme) => ({
              display: 'grid',
              placeItems: 'center',
              flexShrink: 0,
              width: { xs: 44, sm: 52 },
              height: { xs: 44, sm: 52 },
              borderRadius: 2,
              color: 'primary.main',
              bgcolor: alpha(theme.palette.primary.main, 0.09),
            })}
          >
            {icone || <SchoolOutlinedIcon />}
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="overline"
              color="primary.main"
              fontWeight={800}
              letterSpacing={1.1}
              lineHeight={1.5}
            >
              USMBA · ESPACE PROFESSEUR
            </Typography>
            <Typography
              component="h1"
              variant="h4"
              fontWeight={750}
              sx={{
                mt: 0.25,
                fontSize: { xs: '1.55rem', sm: '1.85rem', md: '2rem' },
                lineHeight: 1.2,
                overflowWrap: 'anywhere',
              }}
            >
              {titre}
            </Typography>
            <Typography
              color="text.secondary"
              sx={{ mt: 0.75, maxWidth: 920, lineHeight: 1.65 }}
            >
              {description}
            </Typography>
          </Box>
        </Stack>
      </Paper>
      {children}
    </Stack>
  );
}

export function EtatIndisponible({ icone, titre, description, children }) {
  return (
    <Paper
      variant="outlined"
      sx={{ p: { xs: 3, sm: 4, md: 5 }, textAlign: 'center' }}
    >
      <Stack alignItems="center" spacing={1.5}>
        <Box
          aria-hidden="true"
          sx={(theme) => ({
            display: 'grid',
            placeItems: 'center',
            width: 64,
            height: 64,
            borderRadius: 3,
            color: 'primary.main',
            bgcolor: alpha(theme.palette.primary.main, 0.08),
            '& .MuiSvgIcon-root': { fontSize: 32 },
          })}
        >
          {icone || <HourglassTopOutlinedIcon />}
        </Box>
        <Typography variant="h6" component="h2" fontWeight={700}>
          {titre}
        </Typography>
        <Typography color="text.secondary" sx={{ maxWidth: 620, lineHeight: 1.65 }}>
          {description}
        </Typography>
        <Chip
          icon={<HourglassTopOutlinedIcon />}
          label="API métier en attente"
          size="small"
          color="warning"
          variant="outlined"
        />
        {children}
      </Stack>
    </Paper>
  );
}

export function ListeEnAttente({ fonctionnalite, colonnes, actions }) {
  return (
    <Stack spacing={2}>
      <Alert
        type="info"
        message={`La fonctionnalité « ${fonctionnalite} » sera activée après l’intégration de son API métier. Aucune donnée n’est simulée.`}
      />

      <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1}
          alignItems={{ sm: 'center' }}
          justifyContent="space-between"
          sx={{ p: { xs: 1.5, sm: 2 } }}
        >
          <Box>
            <Typography variant="subtitle1" fontWeight={700}>
              Registre
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Les données seront affichées ici lorsqu’elles seront disponibles.
            </Typography>
          </Box>
          <Chip
            icon={<HourglassTopOutlinedIcon />}
            label="API en attente"
            size="small"
            color="warning"
            variant="outlined"
          />
        </Stack>

        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={1.5}
          alignItems={{ md: 'center' }}
          sx={{ px: { xs: 1.5, sm: 2 }, pb: 2 }}
        >
          <TextField
            disabled
            fullWidth
            size="small"
            label="Recherche"
            placeholder="Disponible après intégration de l’API"
            InputProps={{
              startAdornment: <SearchOutlinedIcon color="disabled" sx={{ mr: 1 }} />,
            }}
          />
          <Stack direction="row" spacing={1}>
            <Button disabled variant="outlined" startIcon={<FilterListOutlinedIcon />}>
              Filtres
            </Button>
            {actions}
          </Stack>
        </Stack>

        <Box sx={{ px: { xs: 1.5, sm: 2 } }}>
          <DataTable
            colonnes={colonnes}
            lignes={[]}
            messageVide="Aucune donnée métier n’a été chargée. L’API Professeur n’est pas encore disponible."
          />
        </Box>
        <Box sx={{ px: { xs: 1, sm: 2 } }}>
          <Pagination
            count={0}
            limit={10}
            offset={0}
            onChange={() => {}}
            disabled
          />
        </Box>
      </Paper>
    </Stack>
  );
}
