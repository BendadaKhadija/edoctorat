import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import Etoile from '../../components/zellige/Etoile';
import { getCalendrier } from '../../api/publicApi';
import usePublicData from './usePublicData';

const aujourdhuiLocal = () => new Date().toLocaleDateString('en-CA'); // AAAA-MM-JJ, heure locale

/** Les etapes du calendrier du pole : une etoile par etape, celles en cours sont remplies. */
export default function EtapesConcours() {
  const { t, i18n } = useTranslation();
  const { donnees } = usePublicData(getCalendrier);
  const [jour] = useState(aujourdhuiLocal);

  if (donnees.length === 0) return null; // pas de calendrier : la page reste complete sans cette bande

  const etapes = [...donnees].sort((a, b) => a.dateDebut.localeCompare(b.dateDebut) || a.dateFin.localeCompare(b.dateFin));
  const langue = i18n.language.startsWith('ar') ? 'ar-MA' : 'fr-FR';
  const court = (iso) => new Date(`${iso}T00:00`).toLocaleDateString(langue, { day: 'numeric', month: 'long' });

  return (
    <Box component="section" sx={{ bgcolor: 'white', py: { xs: 5, md: 8 } }}>
      <Container maxWidth="lg">
        <Typography variant="h4" component="h2" sx={{ mb: 4 }}>{t('home.accueil.etapes', 'Les étapes du concours')}</Typography>
        <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: `repeat(${etapes.length}, minmax(0, 1fr))` } }}>
          {etapes.map((e, i) => {
            const enCours = jour >= e.dateDebut && jour <= e.dateFin;
            const passee = jour > e.dateFin;
            return (
              <Box component="li" key={e.id} sx={{ display: 'flex', flexDirection: { xs: 'row', md: 'column' }, gap: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Etoile taille={72} fond={enCours ? 'secondary.main' : 'primary.main'} contour={!enCours && !passee}>{i + 1}</Etoile>
                  {i < etapes.length - 1 && (
                    <Box sx={{ display: { xs: 'none', md: 'block' }, flexGrow: 1, height: 3, bgcolor: 'divider' }} />
                  )}
                </Box>
                <Box>
                  <Typography sx={{ fontWeight: 650 }}>{e.action}</Typography>
                  <Typography variant="body2" color="text.secondary">{court(e.dateDebut)} – {court(e.dateFin)}</Typography>
                  {enCours && (
                    <Typography variant="body2" sx={{ color: 'secondary.main', fontWeight: 650, mt: 0.5 }}>
                      {t('home.accueil.en_cours', 'En cours')}
                    </Typography>
                  )}
                </Box>
              </Box>
            );
          })}
        </Box>
      </Container>
    </Box>
  );
}
