import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

import Alert from '../../components/Alert';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';
import ConfirmDialog from '../../components/ConfirmDialog';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import CommissionProgress from './CommissionProgress';
import { PageProfesseur } from './PageProfesseur';
import SelectionCandidats from './SelectionCandidats';
import {
  getEvaluationsProfesseur,
  modifierEvaluationProfesseur,
  getPvSujet,
} from '../../api/professeurApi';
import { messageErreur } from '../../api/axios';
import { chargerToutesLesPages } from './pagination';

export default function CandidatsCommission() {
  const { commissionId, sujetId } = useParams();
  const contexte = [
    commissionId && `Commission ${commissionId}`,
    sujetId && `sujet ${sujetId}`,
  ].filter(Boolean).join(' · ');
  const etapeActive = sujetId ? 3 : commissionId ? 2 : 4;
  const [evaluations, setEvaluations] = useState([]);
  const [rechargement, setRechargement] = useState(0);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  const [evaluationId, setEvaluationId] = useState('');
  const [decisionVerrouillee, setDecisionVerrouillee] = useState(false);
  const [confirmationValidation, setConfirmationValidation] = useState(false);
  const [validationEnCours, setValidationEnCours] = useState(false);
  const [enregistrementEnCours, setEnregistrementEnCours] = useState(false);
  const [evaluationForm, setEvaluationForm] = useState({
    noteDossier: '',
    noteEntretien: '',
    noteEcrite: '',
    langueDossier: '',
    langueEntretien: '',
    decision: '',
  });
  const [notification, setNotification] = useState('');

  useEffect(() => {
    const controleur = new AbortController();
    let actif = true;
    setChargement(true);
    chargerToutesLesPages(
      (limit, offset, signal) => getEvaluationsProfesseur(
        limit,
        offset,
        signal,
        { commissionId, sujetId }
      ),
      controleur.signal
    ).then((toutesEvaluations) => {
      if (!actif) return;
      setEvaluations(toutesEvaluations.filter((item) => (
        !sujetId || String(item.sujet?.id) === String(sujetId)
      )));
      setEvaluationId('');
      setEvaluationForm({
        noteDossier: '',
        noteEntretien: '',
        noteEcrite: '',
        langueDossier: '',
        langueEntretien: '',
        decision: '',
      });
      setDecisionVerrouillee(false);
      setErreur('');
    }).catch((cause) => {
      if (!actif || cause?.code === 'ERR_CANCELED') return;
      setEvaluations([]);
      setErreur(messageErreur(cause, 'Impossible de charger les candidatures de la commission.'));
    }).finally(() => {
      if (actif) setChargement(false);
    });
    return () => {
      actif = false;
      controleur.abort();
    };
  }, [commissionId, sujetId, rechargement]);

  function choisirEvaluation(id) {
    setEvaluationId(id);
    const evaluation = evaluations.find((item) => String(item.id) === String(id));
    setDecisionVerrouillee(Boolean(evaluation?.valider));
    setEvaluationForm({
      noteDossier: evaluation?.noteDossier ?? '',
      noteEntretien: evaluation?.noteEntretien ?? '',
      noteEcrite: evaluation?.noteEcrite ?? '',
      langueDossier: evaluation?.langueDossier ?? '',
      langueEntretien: evaluation?.langueEntretien ?? '',
      decision: evaluation?.decision ?? '',
    });
  }

  function donneesEvaluation(valider = null) {
    return {
      noteDossier: evaluationForm.noteDossier === '' ? null : Number(evaluationForm.noteDossier),
      noteEntretien: evaluationForm.noteEntretien === '' ? null : Number(evaluationForm.noteEntretien),
      noteEcrite: evaluationForm.noteEcrite === '' ? null : Number(evaluationForm.noteEcrite),
      langueDossier: evaluationForm.langueDossier || null,
      langueEntretien: evaluationForm.langueEntretien || null,
      decision: evaluationForm.decision || null,
      valider,
      publier: null,
    };
  }

  function notesValides() {
    return ['noteDossier', 'noteEntretien', 'noteEcrite'].every((champ) => {
      const valeur = evaluationForm[champ];
      return valeur === '' || (
        Number.isFinite(Number(valeur)) && Number(valeur) >= 0 && Number(valeur) <= 20
      );
    });
  }

  async function enregistrerEvaluation() {
    if (!evaluationId || decisionVerrouillee) return;
    if (!notesValides()) {
      setErreur('Chaque note doit être comprise entre 0 et 20.');
      return;
    }
    setEnregistrementEnCours(true);
    try {
      const miseAJour = await modifierEvaluationProfesseur(evaluationId, donneesEvaluation());
      setEvaluations((valeurs) => valeurs.map((item) => (
        String(item.id) === String(miseAJour.id) ? miseAJour : item
      )));
      setErreur('');
      setNotification('Évaluation enregistrée.');
    } catch (cause) {
      setErreur(messageErreur(cause, 'Impossible d’enregistrer l’évaluation.'));
    } finally {
      setEnregistrementEnCours(false);
    }
  }

  async function validerDecision() {
    if (!evaluationId || decisionVerrouillee) return;
    if (!evaluationForm.decision) {
      setErreur('Choisissez une décision avant la validation définitive.');
      setConfirmationValidation(false);
      return;
    }
    if (!notesValides()) {
      setErreur('Chaque note doit être comprise entre 0 et 20.');
      setConfirmationValidation(false);
      return;
    }
    setValidationEnCours(true);
    try {
      const miseAJour = await modifierEvaluationProfesseur(
        evaluationId,
        donneesEvaluation(true)
      );
      setEvaluations((valeurs) => valeurs.map((item) => (
        String(item.id) === String(miseAJour.id) ? miseAJour : item
      )));
      setDecisionVerrouillee(Boolean(miseAJour.valider));
      setConfirmationValidation(false);
      setErreur('');
      setNotification('Décision validée définitivement.');
    } catch (cause) {
      setErreur(messageErreur(cause, 'Impossible de valider la décision.'));
    } finally {
      setValidationEnCours(false);
    }
  }

  async function telechargerPvSujet() {
    if (!sujetId) return;
    try {
      const blob = await getPvSujet(sujetId, commissionId);
      const url = URL.createObjectURL(blob);
      const lien = document.createElement('a');
      lien.href = url;
      lien.download = commissionId
        ? `pv-commission-${commissionId}-sujet-${sujetId}.pdf`
        : `pv-sujet-${sujetId}.pdf`;
      lien.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (cause) {
      setErreur(messageErreur(cause, 'Impossible de générer le PV du sujet.'));
    }
  }

  return (
    <PageProfesseur
      icone={<AssessmentOutlinedIcon />}
      titre="Évaluations des candidats"
      description={contexte
        ? `${contexte} — données chargées depuis les endpoints backend autorisés.`
        : "Examinez les candidatures, préparez la sélection pour l'entretien et saisissez les évaluations."}
    >
      <CommissionProgress etapeActive={etapeActive} />
      {erreur && <Alert type="error" message={erreur} />}
      {notification && <Alert type="success" message={notification} onFermer={() => setNotification('')} />}

      {commissionId && sujetId && (
        <SelectionCandidats
          key={`${commissionId}-${sujetId}`}
          commissionId={commissionId}
          sujetId={sujetId}
          onSelectionValidee={() => setRechargement((valeur) => valeur + 1)}
        />
      )}

      <Card variant="outlined">
        <CardContent>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            justifyContent="space-between"
            alignItems={{ sm: 'center' }}
            sx={{ mb: 2 }}
          >
            <Stack direction="row" spacing={1} alignItems="center">
              <AssessmentOutlinedIcon color="primary" />
              <Typography variant="h6" fontWeight={700}>Évaluation et décision</Typography>
            </Stack>
            <Chip
              size="small"
              label={chargement ? 'Chargement'
                : decisionVerrouillee ? 'Décision définitive'
                  : evaluations.length ? 'Saisie autorisée' : 'Aucune évaluation'}
              color={decisionVerrouillee ? 'success' : evaluations.length ? 'primary' : 'warning'}
              variant="outlined"
            />
          </Stack>
          <FormControl disabled={chargement || evaluations.length === 0} fullWidth sx={{ mb: 2, maxWidth: 560 }}>
            <InputLabel id="evaluation-candidat-label">Candidat à évaluer</InputLabel>
            <Select
              labelId="evaluation-candidat-label"
              value={evaluationId}
              onChange={(event) => choisirEvaluation(event.target.value)}
              label="Candidat à évaluer"
              size="small"
            >
              {evaluations.length === 0 && <MenuItem value="" disabled>Aucune évaluation chargée</MenuItem>}
              {evaluations.map((evaluation) => (
                <MenuItem key={evaluation.id} value={String(evaluation.id)}>
                  {[evaluation.candidat?.prenom, evaluation.candidat?.nom].filter(Boolean).join(' ')
                    || `Candidat ${evaluation.candidat?.id}`}
                </MenuItem>
              ))}
            </Select>
            <FormHelperText>
              Les notes et décisions sont renseignées individuellement pour chaque evaluation confirmée.
            </FormHelperText>
          </FormControl>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                fullWidth
                size="small"
                type="number"
                label="Note de dossier"
                value={evaluationForm.noteDossier}
                disabled={!evaluationId || decisionVerrouillee}
                onChange={(event) => setEvaluationForm((value) => ({
                  ...value,
                  noteDossier: event.target.value,
                }))}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                fullWidth
                size="small"
                type="number"
                label="Note orale"
                value={evaluationForm.noteEntretien}
                disabled={!evaluationId || decisionVerrouillee}
                onChange={(event) => setEvaluationForm((value) => ({
                  ...value,
                  noteEntretien: event.target.value,
                }))}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField
                fullWidth
                size="small"
                type="number"
                label="Note écrite"
                value={evaluationForm.noteEcrite}
                disabled={!evaluationId || decisionVerrouillee}
                onChange={(event) => setEvaluationForm((value) => ({
                  ...value,
                  noteEcrite: event.target.value,
                }))}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 6 }}>
              <TextField
                fullWidth
                size="small"
                label="Langue du dossier"
                value={evaluationForm.langueDossier}
                disabled={!evaluationId || decisionVerrouillee}
                onChange={(event) => setEvaluationForm((value) => ({
                  ...value,
                  langueDossier: event.target.value,
                }))}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 6 }}>
              <TextField
                fullWidth
                size="small"
                label="Langue de l’entretien"
                value={evaluationForm.langueEntretien}
                disabled={!evaluationId || decisionVerrouillee}
                onChange={(event) => setEvaluationForm((value) => ({
                  ...value,
                  langueEntretien: event.target.value,
                }))}
              />
            </Grid>
          </Grid>
          <FormControl disabled={!evaluationId || decisionVerrouillee} fullWidth sx={{ mt: 3, maxWidth: 480 }}>
            <InputLabel id="decision-candidat-label">Décision pour le candidat sélectionné</InputLabel>
            <Select
              labelId="decision-candidat-label"
              value={evaluationForm.decision}
              onChange={(event) => setEvaluationForm((value) => ({
                ...value,
                decision: event.target.value,
              }))}
              label="Décision pour le candidat sélectionné"
              size="small"
            >
              <MenuItem value="" disabled>Choisir une décision</MenuItem>
              <MenuItem value="LP">Liste principale (LP)</MenuItem>
              <MenuItem value="LA">Liste d’attente (LA)</MenuItem>
              <MenuItem value="AUCUN">Aucun candidat retenu</MenuItem>
            </Select>
            <FormHelperText>
              Chaque décision sera prise manuellement pour chaque candidat.
            </FormHelperText>
          </FormControl>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            La commission peut retenir zéro, un ou plusieurs candidats. Chaque décision (LP, LA ou AUCUN) est individuelle; les notes ne déterminent aucune liste automatiquement.
          </Typography>
          {decisionVerrouillee && (
            <Alert severity="success" sx={{ mt: 2 }}>
              Cette décision est définitive et ne peut plus être modifiée.
            </Alert>
          )}
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mt: 2 }}>
            <Button
              variant="contained"
              disabled={!evaluationId || decisionVerrouillee || enregistrementEnCours}
              onClick={enregistrerEvaluation}
            >
              {enregistrementEnCours ? 'Enregistrement…' : 'Enregistrer l’évaluation'}
            </Button>
            <Button
              variant="outlined"
              disabled={!evaluationId || !evaluationForm.decision || decisionVerrouillee || validationEnCours}
              onClick={() => setConfirmationValidation(true)}
            >
              Valider définitivement la décision
            </Button>
          </Stack>
        </CardContent>
      </Card>
      <ConfirmDialog
        ouvert={confirmationValidation}
        titre="Validation définitive"
        message="La décision et l’évaluation de ce candidat seront verrouillées. Cette action est irréversible."
        texteConfirmer="Valider définitivement"
        danger
        onConfirmer={validerDecision}
        onAnnuler={() => !validationEnCours && setConfirmationValidation(false)}
      />

      <Card variant="outlined">
        <CardContent>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            justifyContent="space-between"
            alignItems={{ sm: 'center' }}
            sx={{ mb: 1 }}
          >
            <Stack direction="row" spacing={1} alignItems="center">
              <PictureAsPdfOutlinedIcon color="primary" />
              <Typography variant="h6" fontWeight={700}>Procès-verbal par sujet</Typography>
            </Stack>
            <Chip
              size="small"
              label={sujetId ? 'Génération disponible' : 'Sujet requis'}
              color={sujetId ? 'primary' : 'warning'}
              variant="outlined"
            />
          </Stack>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Le PDF est généré par le backend avec les données disponibles en base.
          </Typography>
          <Paper variant="outlined" sx={{ mb: 2 }}>
            <Box sx={{ px: 2, py: 1.5 }}>
              <Typography variant="subtitle2" fontWeight={700}>Contenu prévu du document</Typography>
            </Box>
            <Divider />
            <List dense disablePadding>
              {[
                'Informations du sujet et du professeur',
                'Date, heure, lieu et membres de la commission',
                'Candidats ayant postulé et notes de dossier',
                'Notes écrites et orales, langues et décisions',
                'Candidats retenus en liste principale (LP) et liste d’attente (LA)',
                'Emplacements de signature des membres de la commission',
              ].map((element) => (
                <ListItem key={element} divider>
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <InfoOutlinedIcon fontSize="small" color="action" />
                  </ListItemIcon>
                  <ListItemText primary={element} />
                </ListItem>
              ))}
            </List>
          </Paper>
          <Button
            disabled={!sujetId}
            variant="outlined"
            startIcon={<PictureAsPdfOutlinedIcon />}
            onClick={telechargerPvSujet}
          >
            Générer et télécharger le PV
          </Button>
          <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
            Le PV signé par les membres est destiné au directeur de laboratoire.
          </Typography>
        </CardContent>
      </Card>
    </PageProfesseur>
  );
}
