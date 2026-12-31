import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { Link } from 'react-router-dom';

import Bouton from './hublots/Bouton';
import { PHOTOS } from './hublots/photos';
import './hublots/hublots.css';

export default function PageNotFound() {
  const { t } = useTranslation();
  return (
    <Box sx={{ textAlign: 'center', pb: 8 }}>
      {/* Le zero de 404 est un hublot. */}
      <p className="hb-404 hb-facade" aria-label="404" dir="ltr">
        <span aria-hidden="true">4</span>
        <img src={PHOTOS.usmba.src} alt="" style={{ objectPosition: PHOTOS.usmba.cadrage }} />
        <span aria-hidden="true">4</span>
      </p>
      <Typography variant="h4" component="h1" gutterBottom>
        {t('commun.page_introuvable', 'Page introuvable')}
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3, px: 2 }}>
        {t('commun.page_introuvable_texte', 'La page que vous cherchez n’existe pas ou a été déplacée.')}
      </Typography>
      <Bouton variant="contained" component={Link} to="/">
        {t('commun.retour_accueil', 'Retour à l’accueil')}
      </Bouton>
    </Box>
  );
}
