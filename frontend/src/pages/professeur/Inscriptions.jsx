import { useEffect, useMemo, useState } from 'react';

import HowToRegOutlinedIcon from '@mui/icons-material/HowToRegOutlined';
import Alert from '@mui/material/Alert';
import Paper from '@mui/material/Paper';

import { messageErreur } from '../../api/axios';
import { getInscriptionsProfesseur } from '../../api/professeurApi';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import { PageProfesseur } from './PageProfesseur';

export default function Inscriptions() {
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
    getInscriptionsProfesseur(limit, offset, controleur.signal)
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
        setErreur(messageErreur(cause, 'Impossible de charger les inscriptions.'));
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
      rendu: (inscription) => (
        [inscription.candidat?.prenom, inscription.candidat?.nom].filter(Boolean).join(' ') || '—'
      ),
    },
    { cle: 'cne', libelle: 'CNE', rendu: (inscription) => inscription.candidat?.cne || '—' },
    { cle: 'sujet', libelle: 'Sujet', rendu: (inscription) => inscription.sujet?.titre || '—' },
    { cle: 'dateDiposeDossier', libelle: 'Date de dépôt' },
    {
      cle: 'valider',
      libelle: 'Statut',
      rendu: (inscription) => inscription.valider ? 'Validée' : 'En attente',
    },
  ], []);

  return (
    <PageProfesseur
      icone={<HowToRegOutlinedIcon />}
      titre="Mes inscriptions"
      description="Consultez les inscriptions liées à vos sujets."
    >
      {erreur && <Alert severity="error">{erreur}</Alert>}
      <Paper variant="outlined" sx={{ p: { xs: 1, sm: 2 } }}>
        <DataTable
          colonnes={colonnes}
          lignes={inscriptions}
          chargement={chargement}
          messageVide="Aucune inscription associée à vos sujets."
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
