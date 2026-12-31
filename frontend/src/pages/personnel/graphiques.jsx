import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

import './espace.css';

// Une seule série par graphique : une seule couleur, et la valeur toujours écrite en toutes lettres.

/** Barres horizontales : comparer des libellés longs. donnees : [{ libelle, nombre }] */
export function BarresHorizontales({ donnees, unite = 'candidature' }) {
  const max = Math.max(1, ...donnees.map(({ nombre }) => nombre));
  return (
    <Stack component="ul" spacing={1.75} sx={{ m: 0, p: 0, listStyle: 'none' }}>
      {donnees.map(({ libelle, nombre }, n) => (
        <Tooltip key={libelle} title={`${libelle} : ${nombre} ${unite}${nombre > 1 ? 's' : ''}`} followCursor>
          <Box component="li">
            <Stack direction="row" spacing={2} sx={{ justifyContent: 'space-between', mb: 0.5 }}>
              <Typography variant="body2" noWrap>{libelle}</Typography>
              <Typography variant="body2" sx={{ fontWeight: 650 }}>{nombre}</Typography>
            </Stack>
            <Box aria-hidden="true" sx={{ height: 8, borderRadius: 1, bgcolor: 'action.hover', overflow: 'hidden' }}>
              <Box className="es-barre" style={{ '--n': n }} sx={{ width: `${(nombre / max) * 100}%`, height: '100%', borderRadius: '0 4px 4px 0', bgcolor: 'primary.main' }} />
            </Box>
          </Box>
        </Tooltip>
      ))}
    </Stack>
  );
}

/** Colonnes : une évolution sur quelques années, de gauche à droite. */
export function Colonnes({ donnees, unite = 'doctorant' }) {
  const max = Math.max(1, ...donnees.map(({ nombre }) => nombre));
  return (
    <Stack component="ul" direction="row" spacing={3} sx={{ m: 0, p: 0, listStyle: 'none', height: 220, alignItems: 'stretch', justifyContent: 'space-around' }}>
      {donnees.map(({ libelle, nombre }, n) => (
        <Tooltip key={libelle} title={`${libelle} : ${nombre} ${unite}${nombre > 1 ? 's' : ''}`}>
          <Stack component="li" sx={{ flex: '0 1 90px', alignItems: 'center' }}>
            <Stack sx={{ flexGrow: 1, width: '100%', justifyContent: 'flex-end', alignItems: 'center', borderBottom: 1, borderColor: 'divider' }}>
              <Typography variant="body2" sx={{ fontWeight: 650, mb: 0.5 }}>{nombre}</Typography>
              <Box aria-hidden="true" className="es-colonne" style={{ '--n': n }} sx={{ width: 24, height: `${(nombre / max) * 78}%`, minHeight: 2, borderRadius: '4px 4px 0 0', bgcolor: 'primary.main' }} />
            </Stack>
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, whiteSpace: 'nowrap' }}>{libelle}</Typography>
          </Stack>
        </Tooltip>
      ))}
    </Stack>
  );
}
