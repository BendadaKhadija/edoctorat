import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { messageErreur } from '../../api/axios';
import { getCandidatsProfesseur } from '../../api/professeurApi';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import { PageProfesseur } from './PageProfesseur';

export default function Candidats() {
  const [candidatures, setCandidatures] = useState([]);
  const [count, setCount] = useState(0);
  const [limit, setLimit] = useState(10);
  const [offset, setOffset] = useState(0);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    const controleur = new AbortController();
    let actif = true;
    setChargement(true);
    getCandidatsProfesseur(limit, offset, controleur.signal)
      .then((page) => {
        if (!actif) return;
        setCandidatures(Array.isArray(page?.results) ? page.results : []);
        setCount(Number.isInteger(page?.count) ? page.count : 0);
        setErreur('');
      })
      .catch((cause) => {
        if (!actif || cause?.code === 'ERR_CANCELED') return;
        setCandidatures([]);
        setCount(0);
        setErreur(messageErreur(cause, 'Impossible de charger les candidats.'));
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
      rendu: (candidature) => (
        <Stack spacing={0.25}>
          <Typography variant="body2" fontWeight={600}>
            {[candidature.candidat?.prenom, candidature.candidat?.nom].filter(Boolean).join(' ') || '—'}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {candidature.candidat?.cne || '—'}
          </Typography>
        </Stack>
      ),
    },
    {
      cle: 'sujet',
      libelle: 'Sujet',
      rendu: (candidature) => candidature.sujet?.titre || '—',
    },
    {
      cle: 'resultat',
      libelle: 'Résultat',
      rendu: (candidature) => candidature.resultat?.decision
        || (candidature.resultat?.valider ? 'Validé' : 'En attente'),
    },
    {
      cle: 'dossier',
      libelle: 'Dossier',
      rendu: (candidature) => (
        <Button
          component={Link}
          to={`/professeur/candidats/${candidature.candidat?.id}`}
          disabled={!candidature.candidat?.id}
          size="small"
        >
          Consulter
        </Button>
      ),
    },
  ], []);

  return (
    <PageProfesseur
      icone={<GroupsOutlinedIcon />}
      titre="Mes candidats"
      description="Consultez les candidatures liées à vos sujets."
    >
      {erreur && <Alert severity="error">{erreur}</Alert>}
      <Paper variant="outlined" sx={{ p: { xs: 1, sm: 2 } }}>
        <DataTable
          colonnes={colonnes}
          lignes={candidatures}
          chargement={chargement}
          messageVide="Aucune candidature associée à vos sujets."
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
    </PageProfesseur>
  );
}
