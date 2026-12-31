import { Link } from 'react-router-dom';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';

import { etoile } from '../../components/zellige/geometrie';
import { EMAUX } from '../../theme';
import useCompteur from './useCompteur';
import './espace.css';

const ETOILE = etoile(50);

/** Un chiffre clé sur un carreau émaillé ; toute la carte ouvre la page. couleur : clé de EMAUX ; rang : ordre d'apparition. */
export default function CarteStatistique({ titre, valeur, detail, icone, chemin, couleur = 'cobalt', rang = 0 }) {
  const affiche = useCompteur(valeur);
  return (
    <Card elevation={0} className="es-carte" style={{ '--n': rang }} sx={{ height: '100%', color: 'white', bgcolor: EMAUX[couleur] }}>
      <CardActionArea
        component={Link}
        to={chemin}
        aria-label={`${titre} : ${valeur ?? 'chargement'}`}
        sx={{ position: 'relative', height: '100%', p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}
      >
        <Box component="svg" aria-hidden="true" viewBox="-50 -50 100 100" className="es-etoile" sx={{ position: 'absolute', insetInlineEnd: -12, top: '50%', width: 120, height: 120, mt: '-60px', fill: 'white', opacity: 0.12 }}>
          <polygon points={ETOILE} />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="body2">{titre}</Typography>
          <Typography component="p" variant="h4" sx={{ mt: 0.5 }}>{affiche ?? <Skeleton width={48} sx={{ bgcolor: 'rgb(255 255 255 / 0.3)' }} />}</Typography>
          {detail && <Typography variant="caption">{detail}</Typography>}
        </Box>
        <Box
          aria-hidden="true"
          sx={{
            position: 'relative',
            display: 'grid',
            placeItems: 'center',
            width: 48,
            height: 48,
            flexShrink: 0,
            borderRadius: '50%',
            color: EMAUX[couleur],
            bgcolor: 'white',
          }}
        >
          {icone}
        </Box>
      </CardActionArea>
    </Card>
  );
}
