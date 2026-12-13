import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

/** Titre commun des pages publiques. */
export default function EnTete({ titre, sousTitre }) {
  return (
    <Box sx={{ bgcolor: 'primary.main', color: 'white', py: 5, mb: 4 }}>
      <Box sx={{ maxWidth: 'lg', mx: 'auto', px: 3 }}>
        <Typography variant="h4" component="h1">{titre}</Typography>
        {sousTitre && <Typography sx={{ mt: 1, opacity: 0.85 }}>{sousTitre}</Typography>}
      </Box>
    </Box>
  );
}
