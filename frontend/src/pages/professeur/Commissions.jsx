import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import Alert from '@mui/material/Alert';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import EventNoteOutlinedIcon from '@mui/icons-material/EventNoteOutlined';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { messageErreur } from '../../api/axios';
import { getCommissionsProfesseur } from '../../api/professeurApi';
import { chargerToutesLesPages } from './pagination';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import CommissionProgress from './CommissionProgress';
import { PageProfesseur } from './PageProfesseur';

function dateFr(date) {
  if (!date) return '—';
  const valeur = new Date(`${date}T00:00:00`);
  return Number.isNaN(valeur.getTime())
    ? '—'
    : valeur.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
}

export default function Commissions() {
  const { commissionId } = useParams();
  const [commissions, setCommissions] = useState([]);
  const [count, setCount] = useState(0);
  const [limit, setLimit] = useState(10);
  const [offset, setOffset] = useState(0);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    const controleur = new AbortController();
    let actif = true;
    setChargement(true);
    const chargementCommissions = commissionId
      ? chargerToutesLesPages(
        (pageLimit, pageOffset, signal) => getCommissionsProfesseur(pageLimit, pageOffset, signal),
        controleur.signal
      ).then((results) => ({
        results,
        count: results.length,
      }))
      : getCommissionsProfesseur(limit, offset, controleur.signal);
    chargementCommissions
      .then((page) => {
        if (!actif) return;
        setCommissions(Array.isArray(page?.results) ? page.results : []);
        setCount(Number.isInteger(page?.count) ? page.count : 0);
        setErreur('');
      })
      .catch((cause) => {
        if (!actif || cause?.code === 'ERR_CANCELED') return;
        setCommissions([]);
        setCount(0);
        setErreur(messageErreur(cause, 'Impossible de charger vos commissions.'));
      })
      .finally(() => {
        if (actif) setChargement(false);
      });
    return () => {
      actif = false;
      controleur.abort();
    };
  }, [commissionId, limit, offset]);

  const colonnes = useMemo(() => [
    { cle: 'dateCommission', libelle: 'Date', rendu: (c) => dateFr(c.dateCommission) },
    { cle: 'heure', libelle: 'Heure', rendu: (c) => c.heure ? String(c.heure).slice(0, 5) : '—' },
    { cle: 'lieu', libelle: 'Lieu', rendu: (c) => c.lieu || '—' },
    {
      cle: 'sujets',
      libelle: 'Sujets',
      rendu: (c) => (
        <Stack direction="row" spacing={0.5} useFlexGap flexWrap="wrap">
          {(c.sujets || []).map((sujet) => (
            <Chip
              key={sujet.id}
              size="small"
              component={Link}
              clickable
              to={`/professeur/commissions/${c.id}/sujets/${sujet.id}`}
              label={sujet.titre}
              variant="outlined"
            />
          ))}
          {!c.sujets?.length && <Typography variant="body2" color="text.secondary">Aucun sujet</Typography>}
        </Stack>
      ),
    },
    {
      cle: 'action',
      libelle: 'Action',
      rendu: (c) => (
        <Button
          component={Link}
          to={`/professeur/commissions/${c.id}`}
          size="small"
          endIcon={<ArrowForwardOutlinedIcon />}
        >
          Consulter
        </Button>
      ),
    },
  ], []);

  if (commissionId) {
    const commission = commissions.find((item) => String(item.id) === String(commissionId));
    return (
      <PageProfesseur
        icone={<EventNoteOutlinedIcon />}
        titre="Sujets de la commission"
        description={commission ? `${dateFr(commission.dateCommission)} · ${commission.lieu || 'Lieu non renseigné'}` : `Commission ${commissionId}`}
      >
        <CommissionProgress etapeActive={1} />
        {erreur && <Alert severity="error">{erreur}</Alert>}
        <DataTable
          colonnes={[
            { cle: 'titre', libelle: 'Sujet' },
            {
              cle: 'action',
              libelle: 'Candidats',
              rendu: (sujet) => (
                <Button
                  component={Link}
                  to={`/professeur/commissions/${commissionId}/sujets/${sujet.id}`}
                  size="small"
                >
                  Examiner
                </Button>
              ),
            },
          ]}
          lignes={commission?.sujets || []}
          chargement={chargement}
          messageVide="Aucun sujet associé à cette commission."
        />
      </PageProfesseur>
    );
  }

  return (
    <PageProfesseur
      icone={<EventNoteOutlinedIcon />}
      titre="Mes commissions"
      description="Consultez les commissions auxquelles vous participez."
    >
      <CommissionProgress etapeActive={0} />
      {erreur && <Alert severity="error">{erreur}</Alert>}
      <Paper variant="outlined" sx={{ p: { xs: 1, sm: 2 } }}>
        <DataTable
          colonnes={colonnes}
          lignes={commissions}
          chargement={chargement}
          messageVide="Aucune commission associée à votre compte."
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
