import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import Zellige from './zellige/Zellige';

const PIECE_ABSENTE = [4, 1];

export default function PageNotFound() {
  const { t } = useTranslation();
  return (
    <Box sx={{ textAlign: 'center', pb: 8 }}>
      {/* La mosaique a perdu une piece, comme l'adresse demandee. */}
      <Box sx={{ position: 'relative', height: { xs: 260, md: 380 }, bgcolor: 'primary.main', mb: 5, overflow: 'hidden' }}>
        <Zellige colonnes={9} lignes={3} graine={5} manque={PIECE_ABSENTE} />
        <Typography component="p" sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: 'white', fontWeight: 700, fontSize: { xs: 26, md: 40 } }}>
          404
        </Typography>
      </Box>
      <Typography variant="h4" component="h1" gutterBottom>
        {t('commun.page_introuvable', 'Page introuvable')}
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        {t('commun.page_introuvable_texte', 'La page que vous cherchez n’existe pas ou a été déplacée.')}
      </Typography>
      <Button variant="contained" component={Link} to="/">
        {t('commun.retour_accueil', 'Retour à l’accueil')}
      </Button>
    </Box>
  );
}
