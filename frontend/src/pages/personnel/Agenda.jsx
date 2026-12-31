import { useState } from 'react';
import { Link } from 'react-router-dom';

import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { commissionsAVenir, dateCourte } from './alertes';
import { semainesDuMois } from './statistiques';
import useListe from './useListe';

const JOURS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const isoDuJour = () => new Date().toLocaleDateString('sv-SE');

/**
 * Calendrier mensuel des commissions, commun aux deux espaces.
 * charger : API des commissions ; lien(commission) : page à ouvrir.
 */
export default function Agenda({ Page, charger, lien }) {
  const { lignes, chargement, erreur } = useListe(charger, 'Impossible de charger les commissions.');
  const [mois, setMois] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [annee, numero] = [mois.getFullYear(), mois.getMonth()];
  const decaler = (n) => setMois(new Date(annee, numero + n, 1));
  const prefixe = `${annee}-${String(numero + 1).padStart(2, '0')}`;
  const duMois = lignes.filter((c) => c.dateCommission?.startsWith(prefixe)).sort((a, b) => `${a.dateCommission}${a.heure}`.localeCompare(`${b.dateCommission}${b.heure}`));
  const prochaine = commissionsAVenir(lignes, undefined, 730)[0];
  const aujourdhui = isoDuJour();

  function allerA(date) {
    const [a, m] = date.split('-').map(Number);
    setMois(new Date(a, m - 1, 1));
  }

  const evenement = (commission) => (
    <ButtonBase
      key={commission.id}
      component={Link}
      to={lien(commission)}
      sx={{ display: 'block', width: '100%', textAlign: 'start', borderRadius: 1, px: 1, py: 0.5, mt: 0.5, bgcolor: 'primary.main', color: 'white', '&:hover': { bgcolor: 'primary.dark' }, '&.Mui-focusVisible': { outline: '3px solid', outlineColor: 'warning.main' } }}
    >
      <Typography variant="caption" sx={{ fontWeight: 700 }}>{commission.heure?.slice(0, 5)}</Typography>
      <Typography variant="caption" component="p" noWrap>{commission.lieu}</Typography>
    </ButtonBase>
  );

  return (
    <Page icone={<CalendarMonthOutlinedIcon />} titre="Agenda" description="Les commissions du mois. Ouvrez une commission pour voir ses membres, ses sujets et ses candidats.">
      {erreur && <Alert severity="error">{erreur}</Alert>}
      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', mb: 2 }}>
          <IconButton aria-label="Mois précédent" onClick={() => decaler(-1)}><ChevronLeftIcon /></IconButton>
          <Typography component="h2" variant="h6" aria-live="polite" sx={{ minWidth: 170, textAlign: 'center', '&::first-letter': { textTransform: 'uppercase' } }}>
            {mois.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
          </Typography>
          <IconButton aria-label="Mois suivant" onClick={() => decaler(1)}><ChevronRightIcon /></IconButton>
          <Button onClick={() => allerA(aujourdhui)}>Aujourd’hui</Button>
          {prochaine && <Button onClick={() => allerA(prochaine.dateCommission)}>Prochaine : {dateCourte(prochaine.dateCommission)}</Button>}
        </Stack>

        <Box component="table" aria-label="Commissions du mois" sx={{ display: { xs: 'none', md: 'table' }, width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
          <thead>
            <tr>{JOURS.map((jour) => <Typography key={jour} component="th" scope="col" variant="body2" color="text.secondary" sx={{ pb: 1, fontWeight: 600 }}>{jour}</Typography>)}</tr>
          </thead>
          <tbody>
            {semainesDuMois(annee, numero).map((semaine) => (
              <tr key={semaine[0]}>
                {semaine.map((date) => (
                  <Box component="td" key={date} sx={{ height: 104, p: 0.75, verticalAlign: 'top', border: 1, borderColor: 'divider', bgcolor: date.startsWith(prefixe) ? 'background.paper' : 'action.hover' }}>
                    <Box
                      component="span"
                      aria-current={date === aujourdhui ? 'date' : undefined}
                      sx={{ display: 'inline-grid', placeItems: 'center', width: 26, height: 26, borderRadius: '50%', fontSize: 13, ...(date === aujourdhui && { bgcolor: 'secondary.main', color: 'white', fontWeight: 700 }), color: date === aujourdhui ? 'white' : date.startsWith(prefixe) ? 'text.primary' : 'text.secondary' }}
                    >
                      {Number(date.slice(8))}
                    </Box>
                    {duMois.filter((c) => c.dateCommission === date).map(evenement)}
                  </Box>
                ))}
              </tr>
            ))}
          </tbody>
        </Box>

        {/* Téléphone : la liste du mois, plus lisible qu'une grille */}
        <Stack spacing={1.5} sx={{ display: { md: 'none' } }}>
          {duMois.map((commission) => (
            <Box key={commission.id}>
              <Typography variant="body2" sx={{ fontWeight: 650 }}>{dateCourte(commission.dateCommission)}</Typography>
              {evenement(commission)}
            </Box>
          ))}
        </Stack>
        {!chargement && !erreur && !duMois.length && <Typography color="text.secondary" sx={{ mt: 2 }}>Aucune commission ce mois-ci.</Typography>}
      </Paper>
    </Page>
  );
}
