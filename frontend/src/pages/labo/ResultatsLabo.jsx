import { useEffect, useMemo, useState } from 'react';

import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import Alert from '@mui/material/Alert';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { messageErreur } from '../../api/axios';
import { getResultatsLabo } from '../../api/laboApi';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';

export default function ResultatsLabo() {
  const [resultats, setResultats] = useState([]);
  const [count, setCount] = useState(0);
  const [limit, setLimit] = useState(10);
  const [offset, setOffset] = useState(0);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    const controleur = new AbortController();
    let actif = true;
    setChargement(true);
    getResultatsLabo(limit, offset, controleur.signal)
      .then((page) => {
        if (!actif) return;
        setResultats(Array.isArray(page?.results) ? page.results : []);
        setCount(Number.isInteger(page?.count) ? page.count : 0);
        setErreur('');
      })
      .catch((cause) => {
        if (!actif || cause?.code === 'ERR_CANCELED') return;
        setResultats([]);
        setCount(0);
        setErreur(messageErreur(cause, 'Impossible de charger les résultats du laboratoire.'));
      })
      .finally(() => {
        if (actif) setChargement(false);
      });
    return () => {
      actif = false;
      controleur.abort();
    };
  }, [limit, offset]);

  const colonnes = useMemo(() => [
    {
      cle: 'candidat',
      libelle: 'Candidat',
      rendu: (item) => [item.candidat?.prenom, item.candidat?.nom].filter(Boolean).join(' ') || '—',
    },
    { cle: 'cne', libelle: 'CNE', rendu: (item) => item.candidat?.cne || '—' },
    { cle: 'sujet', libelle: 'Sujet', rendu: (item) => item.sujet?.titre || '—' },
    { cle: 'noteDossier', libelle: 'Note dossier' },
    { cle: 'noteEntretien', libelle: 'Note entretien' },
    { cle: 'decision', libelle: 'Décision', rendu: (item) => item.decision || '—' },
  ], []);

  return (
    <Stack spacing={3}>
      <Paper component="header" variant="outlined" sx={{ p: 3 }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <AssessmentOutlinedIcon color="primary" />
          <Typography variant="h4" fontWeight={750}>Résultats du laboratoire</Typography>
        </Stack>
      </Paper>
      {erreur && <Alert severity="error">{erreur}</Alert>}
      <Paper variant="outlined" sx={{ p: { xs: 1, sm: 2 } }}>
        <DataTable
          colonnes={colonnes}
          lignes={resultats}
          chargement={chargement}
          messageVide="Aucun résultat enregistré pour ce laboratoire."
        />
        <Pagination
          count={count}
          limit={limit}
          offset={offset}
          disabled={chargement}
          onChange={(nouvelleLimite, nouvelOffset) => {
            setLimit(nouvelleLimite);
            setOffset(nouvelOffset);
          }}
        />
      </Paper>
    </Stack>
  );
}
