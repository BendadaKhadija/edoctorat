import { useEffect, useMemo, useState } from 'react';

import HowToRegOutlinedIcon from '@mui/icons-material/HowToRegOutlined';
import Alert from '@mui/material/Alert';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { messageErreur } from '../../api/axios';
import { getInscritsLabo } from '../../api/laboApi';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';

export default function InscritsLabo() {
  const [inscriptions, setInscriptions] = useState([]);
  const [count, setCount] = useState(0);
  const [limit, setLimit] = useState(10);
  const [offset, setOffset] = useState(0);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    const controleur = new AbortController();
    let actif = true;
    setChargement(true);
    getInscritsLabo(limit, offset, controleur.signal)
      .then((page) => {
        if (!actif) return;
        setInscriptions(Array.isArray(page?.results) ? page.results : []);
        setCount(Number.isInteger(page?.count) ? page.count : 0);
        setErreur('');
      })
      .catch((cause) => {
        if (!actif || cause?.code === 'ERR_CANCELED') return;
        setInscriptions([]);
        setCount(0);
        setErreur(messageErreur(cause, 'Impossible de charger les inscriptions du laboratoire.'));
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
    { cle: 'dateDiposeDossier', libelle: 'Date dépôt' },
    { cle: 'valider', libelle: 'Statut', rendu: (item) => item.valider ? 'Validée' : 'En attente' },
  ], []);

  return (
    <Stack spacing={3}>
      <Paper component="header" variant="outlined" sx={{ p: 3 }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <HowToRegOutlinedIcon color="primary" />
          <Typography variant="h4" fontWeight={750}>Inscriptions du laboratoire</Typography>
        </Stack>
      </Paper>
      {erreur && <Alert severity="error">{erreur}</Alert>}
      <Paper variant="outlined" sx={{ p: { xs: 1, sm: 2 } }}>
        <DataTable
          colonnes={colonnes}
          lignes={inscriptions}
          chargement={chargement}
          messageVide="Aucune inscription enregistrée pour ce laboratoire."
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
