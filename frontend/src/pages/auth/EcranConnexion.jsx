import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import LienHublot from '../../components/hublots/LienHublot';
import { Points } from '../../components/hublots/Icone';
import { PHOTOS } from '../../components/hublots/photos';
import logo from '../../assets/images/usmba-logo.png';

const POINTS = [[12, 16, 54], [88, 14, 30, true], [90, 82, 64], [14, 86, 34, true], [24, 8, 18]];

/** Gabarit des pages de connexion : la facade et son grand hublot d'un cote, le formulaire de l'autre. */
export default function EcranConnexion({ titre, texte, photo = 'usmba', large = false, children }) {
  const { t } = useTranslation();
  return (
    <main className="hb-connexion">
      <div className="hb-mur-photo hb-facade">
        <div>
          <div className="hb-oeil"><img src={PHOTOS[photo].src} alt="" style={{ objectPosition: PHOTOS[photo].cadrage }} /></div>
          <Points liste={POINTS} />
        </div>
      </div>
      <Box sx={{ display: 'grid', placeItems: { xs: 'start center', md: 'center' }, p: { xs: 3, sm: 6 } }}>
        <Box className="hb-formulaire" sx={{ width: '100%', maxWidth: large ? 640 : 420 }}>
          <Box component={LienHublot} to="/home" sx={{ display: 'inline-block' }}>
            <Box component="img" src={logo} alt={t('login.retour_accueil')} sx={{ width: 260, maxWidth: '100%', display: 'block', mb: 5 }} />
          </Box>
          <Typography variant="h4" component="h1">{titre}</Typography>
          <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>{texte}</Typography>
          <div>{children}</div>
        </Box>
      </Box>
    </main>
  );
}
