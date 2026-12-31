import { Link } from 'react-router-dom';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';

import useCompteur from './useCompteur';
import './espace.css';

/** Un chiffre clé ; toute la carte ouvre la page correspondante. rang : ordre d'apparition. */
export default function CarteStatistique({ titre, valeur, detail, icone, chemin, couleur = 'primary', rang = 0 }) {
  const affiche = useCompteur(valeur);
  return (
    <Card variant="outlined" className="es-carte" style={{ '--n': rang }} sx={{ height: '100%' }}>
      <CardActionArea
        component={Link}
        to={chemin}
        aria-label={`${titre} : ${valeur ?? 'chargement'}`}
        sx={{ height: '100%', p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="body2" color="text.secondary">{titre}</Typography>
          <Typography component="p" variant="h4" sx={{ mt: 0.5 }}>{affiche ?? <Skeleton width={48} />}</Typography>
          {detail && <Typography variant="caption" color="text.secondary">{detail}</Typography>}
        </Box>
        <Box
          aria-hidden="true"
          sx={(theme) => ({
            display: 'grid',
            placeItems: 'center',
            width: 48,
            height: 48,
            flexShrink: 0,
            borderRadius: '50%',
            color: `${couleur}.main`,
            bgcolor: alpha(theme.palette[couleur].main, 0.1),
          })}
        >
          {icone}
        </Box>
      </CardActionArea>
    </Card>
  );
}
