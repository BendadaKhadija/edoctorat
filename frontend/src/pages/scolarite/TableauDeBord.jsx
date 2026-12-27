import { useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

import Alert from '../../components/Alert';
import Loader from '../../components/Loader';
import SearchBar from '../../components/SearchBar';
import Etoile from '../../components/zellige/Etoile';
import EtoileEtat from '../../components/zellige/EtoileEtat';
import { getStatistiques } from '../../api/scolariteApi';
import resumePeriode from './periode';

const ETATS = ['VALIDE', 'INCOMPLET', 'A_CONTROLER'];

function Periode({ periode }) {
  const { t, i18n } = useTranslation();
  const { nombre, titre, texte } = resumePeriode(periode, t, i18n.language);
  return (
    <Stack direction="row" sx={{ gap: { xs: 2, sm: 3 }, alignItems: 'center', bgcolor: 'primary.main', color: 'white', borderRadius: 1, p: { xs: 2, sm: 3 }, mb: 3 }}>
      <Etoile taille={92} fond="white" couleur="primary.main">
        <Box component="span" sx={{ fontSize: nombre.length > 4 ? 17 : 26 }}>{nombre}</Box>
      </Etoile>
      <Box>
        <Typography variant="h5" component="h2">{titre}</Typography>
        <Typography sx={{ mt: 0.5, opacity: 0.9 }}>{texte}</Typography>
      </Box>
    </Stack>
  );
}

function Formation({ formation }) {
  const { t } = useTranslation();
  const { dossiers } = formation;
  const valides = dossiers.filter((d) => d.etat === 'VALIDE').length;
  return (
    <Box component="section" sx={{ borderTop: 1, borderColor: 'divider', py: 2.5 }}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', gap: 2, mb: 1.5 }}>
        <Box>
          <Typography component="h3" sx={{ fontWeight: 650 }}>{formation.titre}</Typography>
          <Typography variant="body2" color="text.secondary">{formation.ced}</Typography>
        </Box>
        <Typography variant="body2" sx={{ whiteSpace: 'nowrap', pt: 0.25 }}>
          {t('scolarite.tableau.avancement', { valides, total: dossiers.length })}
        </Typography>
      </Stack>
      <Box component="ul" sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, listStyle: 'none', p: 0, m: 0 }}>
        {dossiers.map((d) => {
          const etat = t(`scolarite.etats.${d.etat}`);
          return (
            <li key={d.id}>
              <Tooltip arrow title={<>{d.nom}<br />{d.cne}<br />{etat}</>}>
                <Box component={RouterLink} to={`/scolarite/dossiers/${d.id}`} aria-label={`${d.nom}, ${etat}`}
                  sx={{
                    display: 'block',
                    borderRadius: 1,
                    transition: 'transform 0.2s',
                    '&:hover': { transform: 'rotate(22.5deg)' },
                    '&:focus-visible': { outline: '3px solid', outlineColor: 'primary.main' },
                    '@media (prefers-reduced-motion: reduce)': { transition: 'none', '&:hover': { transform: 'none' } },
                  }}>
                  <EtoileEtat etat={d.etat} taille={44} />
                </Box>
              </Tooltip>
            </li>
          );
        })}
      </Box>
    </Box>
  );
}

/** /scolarite/tableau-de-bord : une etoile par dossier, la mosaique se complete avec les validations. */
export default function TableauDeBord() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [erreur, setErreur] = useState(false);
  const [recherche, setRecherche] = useState('');

  useEffect(() => {
    let actif = true;
    getStatistiques()
      .then((s) => actif && setStats(s))
      .catch(() => actif && setErreur(true));
    return () => { actif = false; };
  }, []);

  if (!stats) return erreur ? <Alert type="error" message={t('scolarite.tableau.erreur')} /> : <Loader />;

  const nombres = { VALIDE: stats.valides, INCOMPLET: stats.incomplets, A_CONTROLER: stats.aControler };

  function chercher(e) {
    e.preventDefault();
    if (recherche.trim()) navigate(`/scolarite/dossiers?${new URLSearchParams({ recherche: recherche.trim() })}`);
  }

  return (
    <>
      <Stack direction={{ xs: 'column', md: 'row' }} sx={{ gap: 2, justifyContent: 'space-between', alignItems: { md: 'center' }, mb: 3 }}>
        <Typography variant="h4" component="h1">{t('scolarite.menu.tableau')}</Typography>
        <Stack component="form" role="search" direction="row" onSubmit={chercher} sx={{ gap: 1 }}>
          <Box sx={{ flexGrow: 1, width: { md: 320 } }}>
            <SearchBar valeur={recherche} onChange={setRecherche} placeholder={t('scolarite.recherche')} />
          </Box>
          <Button type="submit" variant="contained">{t('scolarite.chercher')}</Button>
        </Stack>
      </Stack>

      <Periode periode={stats.periode} />

      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
        <Typography variant="h5" component="h2">{t('scolarite.tableau.mosaique')}</Typography>
        <Typography color="text.secondary" sx={{ mt: 0.5 }}>
          {t('scolarite.tableau.mosaique_texte')}
        </Typography>
        <Stack direction="row" sx={{ flexWrap: 'wrap', columnGap: 4, rowGap: 1.5, my: 3 }}>
          {ETATS.map((etat) => (
            <Stack key={etat} direction="row" sx={{ gap: 1, alignItems: 'center' }}>
              <EtoileEtat etat={etat} taille={34} />
              <Typography component="span" sx={{ fontSize: 28, fontWeight: 700, lineHeight: 1 }}>{nombres[etat]}</Typography>
              <Typography component="span">{t(`scolarite.${nombres[etat] > 1 ? 'etats_pluriel' : 'etats'}.${etat}`)}</Typography>
            </Stack>
          ))}
        </Stack>
        {stats.formations.map((f) => <Formation key={f.id} formation={f} />)}
        {stats.total === 0 && (
          <Typography color="text.secondary">
            {t('scolarite.tableau.vide')}
          </Typography>
        )}
      </Paper>
    </>
  );
}
