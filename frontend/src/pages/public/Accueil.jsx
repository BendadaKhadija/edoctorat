import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import Zellige from '../../components/zellige/Zellige';
import { etoile } from '../../components/zellige/geometrie';
import { getFormations, getLaboratoires } from '../../api/publicApi';
import { COULEURS as C } from '../../theme';
import EtapesConcours from './EtapesConcours';
import usePublicData from './usePublicData';

const POINTS = etoile(48);

async function chargerNombres() {
  const [formations, labos] = await Promise.all([getFormations(), getLaboratoires()]);
  const ceds = new Set([...formations, ...labos].map((x) => x.ced?.id).filter(Boolean));
  return { ceds: ceds.size, formations: formations.length, labos: labos.length };
}

/** Grand carreau de couleur, avec une etoile coupee par le bord. */
function Carreau({ to, titre, texte, nombre, fond, clair, sx }) {
  return (
    <Box
      component={RouterLink}
      to={to}
      sx={{
        position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
        minHeight: 230, p: 3, borderRadius: 2, textDecoration: 'none', bgcolor: fond, color: clair ? C.encre : 'white',
        '& svg': { transition: 'transform 0.6s cubic-bezier(0.2, 0.8, 0.3, 1)' },
        '&:hover svg': { transform: 'rotate(45deg)' },
        '&:focus-visible': { outline: `4px solid ${C.safran}`, outlineOffset: 3 },
        '@media (prefers-reduced-motion: reduce)': { '& svg': { transition: 'none' } },
        ...sx,
      }}
    >
      <Box component="svg" viewBox="-50 -50 100 100" aria-hidden="true"
        sx={{ position: 'absolute', width: 230, height: 230, top: -64, insetInlineEnd: -64 }}>
        <polygon points={POINTS} fill="white" opacity={clair ? 0.5 : 0.2} />
        <polygon points={POINTS} fill="none" stroke="white" strokeWidth="1.5" transform="scale(0.66) rotate(22.5)" />
        <polygon points={POINTS} fill="white" transform="scale(0.3)" />
      </Box>
      <Box sx={{ position: 'relative' }}>
        {nombre > 0 && <Typography sx={{ fontSize: 56, fontWeight: 700, lineHeight: 1 }}>{nombre}</Typography>}
        <Typography variant="h5" component="h3" sx={{ mt: 1 }}>{titre}</Typography>
        {texte && <Typography variant="body2" sx={{ mt: 0.5, maxWidth: 360 }}>{texte}</Typography>}
      </Box>
    </Box>
  );
}

/** /home : page d'accueil publique. */
export default function Accueil() {
  const { t } = useTranslation();
  const { donnees: n } = usePublicData(chargerNombres);

  return (
    <>
      <Box component="section" sx={{ position: 'relative', overflow: 'hidden', bgcolor: 'primary.main', color: 'white' }}>
        <Box sx={{
          position: { xs: 'relative', md: 'absolute' }, insetBlock: { md: 0 }, insetInlineEnd: { md: 0 },
          width: { xs: '100%', md: '58%' }, height: { xs: 210, md: 'auto' },
        }}>
          <Zellige colonnes={9} lignes={7} graine={2} disperse anime />
        </Box>
        <Container maxWidth="lg" sx={{ position: 'relative' }}>
          <Box sx={{ minHeight: { md: 560 }, maxWidth: { md: '50%' }, py: { xs: 4, md: 8 }, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <Typography component="h1" sx={{ fontSize: { xs: 38, sm: 46, md: 56 }, fontWeight: 700, lineHeight: 1.08 }}>
              {t('home.accueil.titre', 'Votre doctorat commence à Fès')}
            </Typography>
            <Typography sx={{ mt: 3, mb: 4, fontSize: 18, lineHeight: 1.6, maxWidth: 480 }}>
              {t('home.accueil.texte', "Choisissez un sujet de thèse, déposez votre dossier et suivez votre candidature jusqu'à l'inscription.")}
            </Typography>
            <Stack direction="row" sx={{ gap: 1.5, flexWrap: 'wrap' }}>
              <Button component={RouterLink} to="/candidat/login" variant="contained" color="secondary" size="large" sx={{ px: 4, py: 1.5 }}>
                {t('home.welcome.candidater', 'Candidater')}
              </Button>
              <Button component={RouterLink} to="/connexion" size="large"
                sx={{ px: 3, py: 1.5, bgcolor: 'white', color: 'primary.main', '&:hover': { bgcolor: C.ciel } }}>
                {t('home.accueil.personnel', 'Espace du personnel')}
              </Button>
            </Stack>
          </Box>
        </Container>
      </Box>

      <EtapesConcours />

      <Container component="section" maxWidth="lg" sx={{ py: { xs: 5, md: 8 } }}>
        <Typography variant="h4" component="h2" sx={{ mb: 4 }}>{t('home.accueil.decouvrir', 'Trouvez votre place dans la recherche')}</Typography>
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: 'repeat(6, minmax(0, 1fr))' } }}>
          <Carreau to="/home/formations" fond={C.cobalt} nombre={n.formations} sx={{ gridColumn: { md: 'span 4' }, minHeight: 280 }}
            titre={t('home.welcome.formation', 'Formations doctorales')}
            texte={t('home.accueil.formations', 'Les axes de recherche et les établissements qui les portent.')} />
          <Carreau to="/home/ced" fond={C.rouge} nombre={n.ceds} sx={{ gridColumn: { md: 'span 2' } }}
            titre={t('home.accueil.ced', "Centres d'études doctorales")} />
          <Carreau to="/home/laboratoires" fond={C.vert} nombre={n.labos} sx={{ gridColumn: { md: 'span 2' } }}
            titre={t('home.accueil.labos', 'Laboratoires de recherche')} />
          <Carreau to="/home/calendrier" fond={C.ciel} clair sx={{ gridColumn: { md: 'span 2' } }}
            titre={t('home.calendrier.calendrier', 'Calendrier')}
            texte={t('home.accueil.calendrier', 'Les dates pour les candidats et les professeurs.')} />
          <Carreau to="/home/conseils" fond={C.safran} clair sx={{ gridColumn: { md: 'span 2' } }}
            titre={t('home.conseils.conseils', 'Conseils')}
            texte={t('home.accueil.conseils', 'Six conseils avant de choisir votre sujet.')} />
        </Box>
      </Container>
    </>
  );
}
