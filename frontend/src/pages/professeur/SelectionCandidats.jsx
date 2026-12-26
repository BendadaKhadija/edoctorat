import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import Alert from '../../components/Alert';
import DataTable from '../../components/DataTable';
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import FolderOpenOutlinedIcon from '@mui/icons-material/FolderOpenOutlined';
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';
import SortOutlinedIcon from '@mui/icons-material/SortOutlined';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ConfirmDialog from '../../components/ConfirmDialog';
import {
  getSelectionCommission,
  enregistrerSelectionCommission,
  validerSelectionCommission,
} from '../../api/professeurApi';
import { messageErreur } from '../../api/axios';
import {
  ajouterCandidat,
  candidatsDepuisSelection,
  retirerCandidat,
} from './selectionModel';

const colonnes = [
  {
    cle: 'nomComplet',
    libelle: 'Candidat',
    rendu: (candidature) => (
      <Stack spacing={0.25}>
        <Typography variant="body2" fontWeight={600}>
          {candidature.nomComplet || '—'}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {candidature.cne || '—'}
        </Typography>
        {candidature.notificationCreee && (
          <Chip
            size="small"
            color="success"
            variant="outlined"
            label="Notification créée dans l’application"
            sx={{ width: 'fit-content', mt: 0.5 }}
          />
        )}
      </Stack>
    ),
  },
  {
    cle: 'noteDossier',
    libelle: 'Note de dossier',
    rendu: (candidature) => (
      Number.isFinite(candidature.noteDossier) ? candidature.noteDossier : '—'
    ),
  },
  {
    cle: 'dossier',
    libelle: 'Dossier',
    rendu: (candidature) => (
      <Button
        component={candidature.candidatId ? Link : 'button'}
        {...(candidature.candidatId
          ? { to: `/professeur/candidats/${candidature.candidatId}` }
          : {})}
        disabled={!candidature.candidatId}
        size="small"
        startIcon={<FolderOpenOutlinedIcon />}
        onClick={(event) => event.stopPropagation()}
      >
        Consulter
      </Button>
    ),
  },
];

function comparerNotesDossier(a, b, croissant) {
  const noteA = Number.isFinite(a.noteDossier) ? a.noteDossier : null;
  const noteB = Number.isFinite(b.noteDossier) ? b.noteDossier : null;
  if (noteA === null && noteB === null) return 0;
  if (noteA === null) return 1;
  if (noteB === null) return -1;
  return croissant ? noteA - noteB : noteB - noteA;
}

function ListeCandidats({
  titre,
  description,
  vide,
  candidatures,
  selectionId,
  chargement,
  onSelectionner,
  onDoubleClic,
}) {
  return (
    <Paper variant="outlined" sx={{ height: '100%', overflow: 'hidden' }}>
      <CardContent>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1}
          justifyContent="space-between"
          alignItems={{ sm: 'flex-start' }}
          sx={{ mb: 2 }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="subtitle1" fontWeight={700}>{titre}</Typography>
            <Typography variant="body2" color="text.secondary">{description}</Typography>
          </Box>
          {candidatures.length > 0 && (
            <Chip
              size="small"
              label={`${candidatures.length} candidat${candidatures.length > 1 ? 's' : ''}`}
              variant="outlined"
            />
          )}
        </Stack>
        <DataTable
          colonnes={colonnes}
          lignes={candidatures}
          chargement={chargement}
          messageVide={vide}
          selectedRowId={selectionId}
          onRowClick={onSelectionner}
          onDoubleClickRow={onDoubleClic}
        />
      </CardContent>
    </Paper>
  );
}

export default function SelectionCandidats({
  commissionId,
  sujetId,
  onSelectionValidee = () => {},
}) {
  const [candidatsEntretienIds, setCandidatsEntretienIds] = useState([]);
  const [candidaturesDepuisSelection, setCandidaturesDepuisSelection] = useState(null);
  const [chargementSelection, setChargementSelection] = useState(Boolean(commissionId && sujetId));
  const [selectionChargee, setSelectionChargee] = useState(false);
  const [selectionEnCours, setSelectionEnCours] = useState(false);
  const [notificationsCreeesIds, setNotificationsCreeesIds] = useState([]);
  const [postulantSelectionne, setPostulantSelectionne] = useState(null);
  const [candidatEntretienSelectionne, setCandidatEntretienSelectionne] = useState(null);
  const [triCroissant, setTriCroissant] = useState(false);
  const [verrouillee, setVerrouillee] = useState(false);
  const [erreurSelection, setErreurSelection] = useState('');
  const [confirmationEnvoi, setConfirmationEnvoi] = useState(false);
  const [envoiEnCours, setEnvoiEnCours] = useState(false);
  const persistanceEnCours = useRef(false);

  useEffect(() => {
    if (!commissionId || !sujetId) return undefined;
    const controleur = new AbortController();
    let actif = true;
    getSelectionCommission(commissionId, sujetId, controleur.signal)
      .then((selection) => {
        if (!actif) return;
        setCandidaturesDepuisSelection(candidatsDepuisSelection(selection));
        setSelectionChargee(true);
        setVerrouillee(Boolean(selection.verrouillee));
        setCandidatsEntretienIds(
          (selection.candidats || [])
            .filter((item) => item.selected)
            .map((item) => item.candidatId)
        );
        setNotificationsCreeesIds(
          (selection.candidats || [])
            .filter((item) => item.notificationCreee)
            .map((item) => item.candidatId)
        );
        setErreurSelection('');
        if (actif) setChargementSelection(false);
      })
      .catch((cause) => {
        if (!actif || cause?.code === 'ERR_CANCELED') return;
        setErreurSelection(messageErreur(cause, 'Impossible de charger la selection.'));
      });
    return () => {
      actif = false;
      controleur.abort();
    };
  }, [commissionId, sujetId]);

  async function persisterSelection(ids) {
    if (!commissionId || !sujetId || !selectionChargee
        || persistanceEnCours.current || verrouillee) return false;
    persistanceEnCours.current = true;
    setSelectionEnCours(true);
    try {
      const selection = await enregistrerSelectionCommission(commissionId, sujetId, ids);
      setVerrouillee(Boolean(selection.verrouillee));
      setErreurSelection('');
      return true;
    } catch (cause) {
      setErreurSelection(messageErreur(cause, 'Impossible d’enregistrer la selection.'));
      return false;
    } finally {
      persistanceEnCours.current = false;
      setSelectionEnCours(false);
    }
  }

  const idsSelectionnes = useMemo(() => new Set(candidatsEntretienIds), [candidatsEntretienIds]);
  const idsNotificationsCreees = useMemo(
    () => new Set(notificationsCreeesIds),
    [notificationsCreeesIds]
  );
  const candidaturesSource = candidaturesDepuisSelection ?? [];
  const candidaturesAvecEtat = candidaturesSource.map((candidature) => ({
    ...candidature,
    notificationCreee: idsNotificationsCreees.has(candidature.id),
  }));
  const postulants = candidaturesAvecEtat.filter((candidature) => !idsSelectionnes.has(candidature.id));
  const candidatsEntretien = candidatsEntretienIds
    .map((id) => candidaturesAvecEtat.find((candidature) => candidature.id === id))
    .filter(Boolean);

  const postulantsTries = useMemo(
    () => [...postulants].sort((a, b) => comparerNotesDossier(a, b, triCroissant)),
    [postulants, triCroissant]
  );
  const candidatsEntretienTries = useMemo(
    () => [...candidatsEntretien].sort((a, b) => comparerNotesDossier(a, b, triCroissant)),
    [candidatsEntretien, triCroissant]
  );

  const notesDisponibles = candidaturesSource.some(
    (candidature) => Number.isFinite(candidature.noteDossier)
  );

  async function deplacerVersEntretien(candidature) {
    if (!candidature || verrouillee || persistanceEnCours.current) return;
    const nouveaux = ajouterCandidat(candidatsEntretienIds, candidature.id);
    const ok = await persisterSelection(nouveaux);
    if (!ok) return;
    setCandidatsEntretienIds(nouveaux);
    setPostulantSelectionne(null);
    setCandidatEntretienSelectionne(candidature.id);
  }

  async function retirerDeSelection(candidature) {
    if (!candidature || verrouillee || persistanceEnCours.current) return;
    const nouveaux = retirerCandidat(candidatsEntretienIds, candidature.id);
    const ok = await persisterSelection(nouveaux);
    if (!ok) return;
    setCandidatsEntretienIds(nouveaux);
    setCandidatEntretienSelectionne(null);
    setPostulantSelectionne(candidature.id);
  }

  async function confirmerEnvoi() {
    if (!commissionId || !sujetId || !selectionChargee || persistanceEnCours.current) return;
    setEnvoiEnCours(true);
    try {
      const selection = await validerSelectionCommission(commissionId, sujetId);
      setVerrouillee(Boolean(selection.verrouillee));
      setNotificationsCreeesIds(
        (selection.candidats || [])
          .filter((item) => item.notificationCreee)
          .map((item) => item.candidatId)
      );
      setConfirmationEnvoi(false);
      setErreurSelection('');
      onSelectionValidee();
    } catch (cause) {
      setErreurSelection(messageErreur(cause, 'Impossible de valider et notifier la selection.'));
    } finally {
      setEnvoiEnCours(false);
    }
  }

  return (
    <Card variant="outlined">
      <CardContent>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          justifyContent="space-between"
          alignItems={{ sm: 'center' }}
          sx={{ mb: 2 }}
        >
          <Box>
            <Typography variant="h6" fontWeight={700}>Sélection pour l’entretien</Typography>
            <Typography variant="body2" color="text.secondary">
              Choisissez manuellement les candidats à convoquer. La note ne déclenche aucune sélection automatique.
            </Typography>
          </Box>
          <Button
            disabled={!notesDisponibles || candidaturesSource.length < 2 || chargementSelection}
            variant="outlined"
            startIcon={<SortOutlinedIcon />}
            aria-pressed={triCroissant}
            onClick={() => setTriCroissant((croissant) => !croissant)}
          >
            Trier par note {triCroissant ? 'croissante' : 'décroissante'}
          </Button>
        </Stack>

        <Alert
          type={erreurSelection ? 'error' : verrouillee ? 'success' : 'info'}
          message={erreurSelection || (verrouillee
            ? 'La sélection est verrouillée. Les convocations sont des notifications dans l’application; aucun e-mail n’est envoyé.'
            : 'Les déplacements sont enregistrés dans la base pour cette commission et ce sujet.')}
        />

        <Grid container spacing={2} alignItems="stretch">
          <Grid size={{ xs: 12, md: 5 }}>
            <ListeCandidats
              titre="Candidats ayant postulé"
              description="Sélectionnez une ligne puis déplacez-la, ou double-cliquez dessus."
              vide="Aucune candidature associée à ce sujet."
              candidatures={postulantsTries}
              selectionId={postulantSelectionne}
              chargement={chargementSelection}
              onSelectionner={(candidature) => setPostulantSelectionne(candidature.id)}
              onDoubleClic={deplacerVersEntretien}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 2 }}>
            <Stack
              spacing={1}
              justifyContent="center"
              alignItems="stretch"
              sx={{ height: '100%', minHeight: { xs: 'auto', md: 180 } }}
            >
              <Button
                disabled={postulantSelectionne === null || verrouillee || selectionEnCours}
                variant="contained"
                endIcon={<ArrowForwardOutlinedIcon />}
                aria-label="Ajouter le candidat sélectionné à la liste d’entretien"
                onClick={() => deplacerVersEntretien(
                  postulants.find((item) => item.id === postulantSelectionne)
                )}
              >
                Ajouter
              </Button>
              <Button
                disabled={candidatEntretienSelectionne === null || verrouillee || selectionEnCours}
                variant="outlined"
                startIcon={<ArrowBackOutlinedIcon />}
                aria-label="Retirer le candidat sélectionné de la liste d’entretien"
                onClick={() => retirerDeSelection(
                  candidatsEntretien.find((item) => item.id === candidatEntretienSelectionne)
                )}
              >
                Retirer
              </Button>
            </Stack>
          </Grid>
          <Grid size={{ xs: 12, md: 5 }}>
            <ListeCandidats
              titre="Sélectionnés pour l’entretien"
              description="Cette sélection peut contenir zéro, un ou plusieurs candidats."
              vide="Aucun candidat sélectionné."
              candidatures={candidatsEntretienTries}
              selectionId={candidatEntretienSelectionne}
              chargement={chargementSelection}
              onSelectionner={(candidature) => setCandidatEntretienSelectionne(candidature.id)}
              onDoubleClic={retirerDeSelection}
            />
          </Grid>
        </Grid>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          justifyContent="space-between"
          alignItems={{ sm: 'center' }}
          sx={{ mt: 2 }}
        >
          <Typography variant="caption" color="text.secondary">
            {candidatsEntretienIds.length} candidat(s) sélectionné(s). Une confirmation est requise avant la validation.
          </Typography>
          <Button
            disabled={!selectionChargee || verrouillee || !commissionId || !sujetId
              || envoiEnCours || selectionEnCours}
            variant="contained"
            startIcon={<SendOutlinedIcon />}
            onClick={() => setConfirmationEnvoi(true)}
          >
            Valider et créer les notifications
          </Button>
        </Stack>
      </CardContent>
      <ConfirmDialog
        ouvert={confirmationEnvoi}
        titre="Valider la sélection"
        message={`Vous allez verrouiller la sélection de ${candidatsEntretienIds.length} candidat(s) et créer des notifications dans l’application. Aucun e-mail ne sera envoyé. Continuer ?`}
        texteConfirmer="Valider et créer"
        danger
        onConfirmer={confirmerEnvoi}
        onAnnuler={() => !envoiEnCours && setConfirmationEnvoi(false)}
      />
    </Card>
  );
}
