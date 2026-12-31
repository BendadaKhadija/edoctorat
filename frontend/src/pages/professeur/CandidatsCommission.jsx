import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

import Alert from '../../components/Alert';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import BoutonsPv from '../personnel/BoutonsPv';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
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

  const sansEntretien = ['REJETE', 'ABSENT'].includes(evaluationForm.decision);

  function choisirDecision(decision) {
    setEvaluationForm((value) => ({
      ...value,
      decision,
      ...(['REJETE', 'ABSENT'].includes(decision)
        ? { noteEntretien: '', noteEcrite: '', langueEntretien: '' }
        : {}),
    }));
  }

  function donneesEvaluation() {
    return {
      noteDossier: evaluationForm.noteDossier === '' ? null : Number(evaluationForm.noteDossier),
      noteEntretien: evaluationForm.noteEntretien === '' ? null : Number(evaluationForm.noteEntretien),
      noteEcrite: evaluationForm.noteEcrite === '' ? null : Number(evaluationForm.noteEcrite),
      langueDossier: evaluationForm.langueDossier || null,
      langueEntretien: evaluationForm.langueEntretien || null,
      decision: evaluationForm.decision || null,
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

  return (
    <PageProfesseur
      icone={<AssessmentOutlinedIcon />}
      titre="Évaluations des candidats"
      description={contexte
        ? `${contexte} : sélectionnez les candidats, puis saisissez les notes et les décisions.`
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
            sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' }, mb: 2 }}
          >
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <AssessmentOutlinedIcon color="primary" />
              <Typography variant="h6" sx={{ fontWeight: 700 }}>Évaluation et décision</Typography>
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
                disabled={!evaluationId || decisionVerrouillee || sansEntretien}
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
                disabled={!evaluationId || decisionVerrouillee || sansEntretien}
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
                disabled={!evaluationId || decisionVerrouillee || sansEntretien}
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
              onChange={(event) => choisirDecision(event.target.value)}
              label="Décision pour le candidat sélectionné"
              size="small"
            >
              <MenuItem value="" disabled>Choisir une décision</MenuItem>
              <MenuItem value="LP">Liste principale (LP)</MenuItem>
              <MenuItem value="LA">Liste d’attente (LA)</MenuItem>
              <MenuItem value="AUCUN">Non retenu (AUCUN)</MenuItem>
              <MenuItem value="REJETE">Dossier rejeté, non convoqué (REJETE)</MenuItem>
              <MenuItem value="ABSENT">Absent à l’entretien (ABSENT)</MenuItem>
            </Select>
            <FormHelperText>
              La décision reste modifiable jusqu’à sa validation par le directeur du laboratoire.
            </FormHelperText>
          </FormControl>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            La commission peut retenir zéro, un ou plusieurs candidats. Chaque décision est individuelle; les notes ne déterminent aucune liste automatiquement. REJETE concerne un candidat non convoqué, ABSENT un candidat convoqué qui ne s’est pas présenté : ils n’ont pas de notes d’entretien.
          </Typography>
          {decisionVerrouillee && (
            <Alert
              type="success"
              message="Cette décision a été validée par le directeur du laboratoire et ne peut plus être modifiée."
            />
          )}
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mt: 2 }}>
            <Button
              variant="contained"
              disabled={!evaluationId || decisionVerrouillee || enregistrementEnCours}
              onClick={enregistrerEvaluation}
            >
              {enregistrementEnCours ? 'Enregistrement…' : 'Enregistrer l’évaluation'}
            </Button>
          </Stack>
        </CardContent>
      </Card>
      {sujetId && (
        <Card variant="outlined">
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>Procès-verbal du sujet</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              À faire signer par les membres de la commission, puis à transmettre au directeur de laboratoire.
            </Typography>
            <BoutonsPv
              charger={(langue) => getPvSujet(sujetId, commissionId, langue)}
              nomFichier={commissionId ? `pv-commission-${commissionId}-sujet-${sujetId}` : `pv-sujet-${sujetId}`}
              onErreur={setErreur}
            />
          </CardContent>
        </Card>
      )}
    </PageProfesseur>
  );
}
