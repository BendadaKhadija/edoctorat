import { Link } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

export default function PageNotFound() {
  return (
    <Box sx={{ textAlign: 'center', py: 10, px: 2 }}>
      <Typography variant="h2" color="primary" fontWeight={700}>404</Typography>
      <Typography variant="h6" gutterBottom>Page introuvable</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        La page que vous cherchez n existe pas ou a ete deplacee.
      </Typography>
      <Button variant="contained" component={Link} to="/">
        Retour a l accueil
      </Button>
    </Box>
  );
}