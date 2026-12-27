import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import Zellige from '../../components/zellige/Zellige';

/** Titre commun des pages publiques, avec la mosaique qui se defait vers le texte. */
export default function EnTete({ titre, sousTitre }) {
  return (
    <Box sx={{ position: 'relative', overflow: 'hidden', bgcolor: 'primary.main', color: 'white', mb: 5 }}>
      <Box sx={{ position: 'absolute', insetBlock: 0, insetInlineEnd: 0, width: { xs: '34%', md: '46%' } }}>
        <Zellige colonnes={8} lignes={3} graine={7} disperse sx={{ minWidth: 420 }} />
      </Box>
      <Container maxWidth="lg" sx={{ position: 'relative', py: { xs: 5, md: 7 } }}>
        <Box sx={{ maxWidth: { xs: '64%', md: '54%' } }}>
          <Typography variant="h3" component="h1" sx={{ fontSize: { xs: 28, md: 42 } }}>{titre}</Typography>
          {sousTitre && <Typography sx={{ mt: 1.5 }}>{sousTitre}</Typography>}
        </Box>
      </Container>
    </Box>
  );
}
