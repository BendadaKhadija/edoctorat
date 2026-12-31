import { useEffect } from 'react';

import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import Zellige from '../../components/zellige/Zellige';

/** Bandeau de titre commun aux deux espaces, avec une frise de zellige. */
export default function EnTetePage({ titre, description, icone, actions }) {
  useEffect(() => {
    document.title = `${titre} · eDoctorat USMBA`;
    return () => { document.title = 'eDoctorat — USMBA'; };
  }, [titre]);

  return (
    <Paper component="header" variant="outlined" sx={{ display: 'flex', overflow: 'hidden' }}>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        sx={{ flexGrow: 1, minWidth: 0, p: { xs: 2, sm: 3 }, alignItems: { md: 'center' }, justifyContent: 'space-between' }}
      >
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center', minWidth: 0 }}>
          <Box
            aria-hidden="true"
            sx={{
              display: 'grid',
              placeItems: 'center',
              flexShrink: 0,
              width: { xs: 44, sm: 52 },
              height: { xs: 44, sm: 52 },
              borderRadius: '50%',
              color: 'white',
              bgcolor: 'primary.main',
            }}
          >
            {icone}
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              component="h1"
              variant="h4"
              sx={{ fontSize: { xs: '1.4rem', sm: '1.7rem' }, overflowWrap: 'anywhere' }}
            >
              {titre}
            </Typography>
            {description && (
              <Typography color="text.secondary" sx={{ mt: 0.5, maxWidth: 760, lineHeight: 1.6 }}>{description}</Typography>
            )}
          </Box>
        </Stack>
        {actions && <Box sx={{ flexShrink: 0 }}>{actions}</Box>}
      </Stack>
      <Box sx={{ width: 112, flexShrink: 0, bgcolor: 'primary.main', display: { xs: 'none', sm: 'block' } }}>
        <Zellige colonnes={2} lignes={2} graine={7} />
      </Box>
    </Paper>
  );
}
