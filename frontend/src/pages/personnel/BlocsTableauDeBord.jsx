import { Link } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { commissionsAVenir, dateCourte } from './alertes';
import { libelleStatut } from './statuts';

function Bloc({ titre, chemin, children }) {
  return (
    <Paper component="section" variant="outlined" sx={{ p: { xs: 2, sm: 3 }, height: '100%' }}>
      <Stack direction="row" spacing={2} sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography component="h2" variant="h6">{titre}</Typography>
        <Button component={Link} to={chemin} size="small" sx={{ flexShrink: 0 }}>Voir tout</Button>
      </Stack>
      {children}
    </Paper>
  );
}

/** Barres horizontales : nombre de candidatures par décision. */
export function RepartitionDecisions({ titre, decisions, chemin }) {
  const total = decisions.length;
  const lignes = ['LP', 'LA', 'AUCUN', 'REJETE', 'ABSENT', null]
    .map((code) => ({ libelle: libelleStatut(code), nombre: decisions.filter((d) => (d ?? null) === code).length }))
    .filter(({ nombre }) => nombre > 0);

  return (
    <Bloc titre={titre} chemin={chemin}>
      {!total && <Typography color="text.secondary">Aucune candidature pour le moment.</Typography>}
      <Stack spacing={1.75}>
        {lignes.map(({ libelle, nombre }) => (
          <Box key={libelle}>
            <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 0.5 }}>
              <Typography variant="body2">{libelle}</Typography>
              <Typography variant="body2" sx={{ fontWeight: 650, fontVariantNumeric: 'tabular-nums' }}>{nombre}</Typography>
            </Stack>
            <Box aria-hidden="true" sx={{ height: 8, borderRadius: 4, bgcolor: 'action.hover' }}>
              <Box sx={{ width: `${(nombre / total) * 100}%`, height: '100%', borderRadius: 4, bgcolor: 'primary.main' }} />
            </Box>
          </Box>
        ))}
      </Stack>
    </Bloc>
  );
}

export function ProchainesCommissions({ commissions, chemin }) {
  const prochaines = commissionsAVenir(commissions, undefined, 365).slice(0, 4);
  return (
    <Bloc titre="Prochaines commissions" chemin={chemin}>
      {!prochaines.length && <Typography color="text.secondary">Aucune commission à venir.</Typography>}
      <Stack spacing={2}>
        {prochaines.map((commission) => (
          <Stack key={commission.id} direction="row" spacing={2}>
            <Box sx={{ width: 96, flexShrink: 0 }}>
              <Typography variant="body2" sx={{ fontWeight: 650 }}>{dateCourte(commission.dateCommission)}</Typography>
              <Typography variant="body2" color="text.secondary">{commission.heure?.slice(0, 5) ?? '—'}</Typography>
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>{commission.lieu || 'Lieu non renseigné'}</Typography>
              <Typography variant="body2" color="text.secondary">
                {commission.sujets?.length ? commission.sujets.map((s) => s.titre).join(' · ') : 'Aucun sujet'}
              </Typography>
            </Box>
          </Stack>
        ))}
      </Stack>
    </Bloc>
  );
}
