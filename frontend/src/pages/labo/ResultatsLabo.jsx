import { useEffect, useMemo, useState } from 'react';

import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { messageErreur } from '../../api/axios';
import { getResultatsLabo, validerResultatLabo } from '../../api/laboApi';
import ConfirmDialog from '../../components/ConfirmDialog';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import { libelleDecision } from '../pole/decisions';

const nomCandidat = (item) => [item.candidat?.prenom, item.candidat?.nom].filter(Boolean).join(' ') || '—';

export default function ResultatsLabo() {
  const [resultats, setResultats] = useState([]);
  const [count, setCount] = useState(0);
  const [limit, setLimit] = useState(10);
  const [offset, setOffset] = useState(0);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  const [aValider, setAValider] = useState(null);
  const [validationEnCours, setValidationEnCours] = useState(false);
  const [notification, setNotification] = useState('');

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
      rendu: nomCandidat,
    },
    { cle: 'cne', libelle: 'CNE', rendu: (item) => item.candidat?.cne || '—' },
    { cle: 'sujet', libelle: 'Sujet', rendu: (item) => item.sujet?.titre || '—' },
    { cle: 'noteDossier', libelle: 'Note dossier' },
    { cle: 'noteEntretien', libelle: 'Note entretien' },
    { cle: 'decision', libelle: 'Décision', rendu: (item) => libelleDecision(item.decision) },
    {
      cle: 'valider',
      libelle: 'Validation',
      rendu: (item) => {
        if (item.valider) return <Chip size="small" color="success" label="Validé" />;
        if (!item.decision) return <Chip size="small" variant="outlined" label="Décision en attente" />;
        return (
          <Button
            size="small"
            variant="outlined"
            aria-label={`Valider le résultat de ${nomCandidat(item)}`}
            onClick={() => setAValider(item)}
          >
            Valider
          </Button>
        );
      },
    },
  ], []);

  async function confirmerValidation() {
    if (!aValider || validationEnCours) return;
    setValidationEnCours(true);
    setNotification('');
    try {
      const miseAJour = await validerResultatLabo(aValider.id);
      setResultats((valeurs) => valeurs.map((item) => (item.id === miseAJour.id ? miseAJour : item)));
      setErreur('');
      setNotification(`Résultat de ${nomCandidat(miseAJour)} validé.`);
    } catch (cause) {
      setErreur(messageErreur(cause, 'Impossible de valider ce résultat.'));
    } finally {
      setAValider(null);
      setValidationEnCours(false);
    }
  }

  return (
    <Stack spacing={3}>
      <Paper component="header" variant="outlined" sx={{ p: 3 }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <AssessmentOutlinedIcon color="primary" />
          <Typography variant="h4" fontWeight={750}>Résultats du laboratoire</Typography>
        </Stack>
      </Paper>
      {notification && <Alert severity="success" onClose={() => setNotification('')}>{notification}</Alert>}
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
      <ConfirmDialog
        ouvert={Boolean(aValider)}
        titre="Valider le résultat"
        message={aValider
          ? `${nomCandidat(aValider)} — ${libelleDecision(aValider.decision)}. Après validation, les notes et la décision ne peuvent plus être modifiées.`
          : ''}
        texteConfirmer="Valider définitivement"
        onConfirmer={confirmerValidation}
        onAnnuler={() => !validationEnCours && setAValider(null)}
      />
    </Stack>
  );
}
