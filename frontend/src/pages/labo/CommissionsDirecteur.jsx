import { useEffect, useMemo, useRef, useState } from 'react';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Snackbar from '@mui/material/Snackbar';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import EventNoteOutlinedIcon from '@mui/icons-material/EventNoteOutlined';
import Checkbox from '@mui/material/Checkbox';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import InputLabel from '@mui/material/InputLabel';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';

import { messageErreur } from '../../api/axios';
import TableauFiltrable from '../personnel/TableauFiltrable';
import useListe from '../personnel/useListe';
import PageLabo from './PageLabo';
import {
  creerCommission,
  getCommissions,
  getProfesseursLabo,
  getSujetsLabo,
  modifierCommission,
  supprimerCommission,
} from '../../api/laboApi';
import { chargerToutesLesPages } from '../professeur/pagination';

function formaterDate(date) {
  if (!date) return '—';
  const valeur = new Date(`${date}T00:00:00`);
  return Number.isNaN(valeur.getTime())
    ? '—'
    : valeur.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
}

function formaterHeure(heure) {
  return typeof heure === 'string' && heure ? heure.slice(0, 5) : '—';
}

function nomProfesseur(professeur) {
  return [professeur?.prenom, professeur?.nom].filter(Boolean).join(' ').trim() || '—';
}

const texteCommission = (c) => [
  formaterDate(c.dateCommission), c.lieu, ...(c.professeurs || []).map(nomProfesseur), ...(c.sujets || []).map((s) => s.titre),
].join(' ');
const FILTRES = [{
  cle: 'periode',
  libelle: 'Période',
  valeur: (c) => (c.dateCommission >= new Date().toLocaleDateString('sv-SE') ? 'À venir' : 'Passée'),
}];

export default function CommissionsDirecteur() {
  const {
    lignes: commissions, chargement, erreur: erreurChargement, setErreur: setErreurChargement, recharger,
  } = useListe(getCommissions, 'Impossible de charger les commissions.');
  const [commissionASupprimer, setCommissionASupprimer] = useState(null);
  const [suppressionEnCours, setSuppressionEnCours] = useState(false);
  const suppressionVerrouillee = useRef(false);
  const [dialogCommissionOuvert, setDialogCommissionOuvert] = useState(false);
  const [commissionEnEdition, setCommissionEnEdition] = useState(null);
  const [formulaireCommission, setFormulaireCommission] = useState({
    dateCommission: '',
    heure: '',
    lieu: '',
    professeurs: [],
    sujets: [],
  });
  // Tous les profs et sujets du labo (pas seulement ceux des commissions déjà créées)
  const [professeursLabo, setProfesseursLabo] = useState([]);
  const [sujetsLabo, setSujetsLabo] = useState([]);
  const [erreurFormulaire, setErreurFormulaire] = useState('');
  const [soumissionEnCours, setSoumissionEnCours] = useState(false);
  const soumissionVerrouillee = useRef(false);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    const controleur = new AbortController();
    Promise.all([
      chargerToutesLesPages(getProfesseursLabo, controleur.signal),
      chargerToutesLesPages(getSujetsLabo, controleur.signal),
    ]).then(([profs, sujets]) => {
      setProfesseursLabo(profs);
      setSujetsLabo(sujets);
    }).catch((cause) => {
      if (cause?.code !== 'ERR_CANCELED') setErreurChargement(messageErreur(cause, 'Impossible de charger les professeurs et sujets du laboratoire.'));
    });
    return () => controleur.abort();
  }, [setErreurChargement]);

  const professeursDisponibles = useMemo(() => {
    const professeursParId = new Map();
    professeursLabo.forEach((professeur) => {
      if (professeur?.id != null) professeursParId.set(professeur.id, professeur);
    });
    commissions.forEach((commission) => {
      (commission.professeurs || []).forEach((professeur) => {
        if (professeur?.id != null) professeursParId.set(professeur.id, professeur);
      });
    });
    return [...professeursParId.values()]
      .sort((a, b) => nomProfesseur(a).localeCompare(nomProfesseur(b), 'fr'));
  }, [commissions, professeursLabo]);
  const professeursParId = useMemo(
    () => new Map(professeursDisponibles.map((professeur) => [professeur.id, professeur])),
    [professeursDisponibles]
  );

  async function confirmerSuppression() {
    if (!commissionASupprimer || suppressionVerrouillee.current) return;
    suppressionVerrouillee.current = true;
    setSuppressionEnCours(true);

    try {
      await supprimerCommission(commissionASupprimer.id);
      setNotification({
        type: 'success',
        message: 'La commission a été supprimée.',
      });
      setCommissionASupprimer(null);

      recharger();
    } catch (cause) {
      const messageConflit = cause?.response?.status === 409
        ? 'Cette commission ne peut pas être supprimée car des candidats y sont déjà associés.'
        : 'Impossible de supprimer la commission. Réessayez.';
      setNotification({
        type: 'error',
        message: messageErreur(cause, messageConflit),
      });
    } finally {
      suppressionVerrouillee.current = false;
      setSuppressionEnCours(false);
    }
  }

  function ouvrirCreationCommission() {
    setCommissionEnEdition(null);
    setFormulaireCommission({
      dateCommission: '',
      heure: '',
      lieu: '',
      professeurs: [],
      sujets: [],
    });
    setErreurFormulaire('');
    setDialogCommissionOuvert(true);
  }

  function ouvrirModificationCommission(commission) {
    setCommissionEnEdition(commission);
    setFormulaireCommission({
      dateCommission: commission.dateCommission || '',
      heure: formaterHeure(commission.heure) === '—' ? '' : formaterHeure(commission.heure),
      lieu: commission.lieu || '',
      professeurs: (commission.professeurs || [])
        .map((professeur) => professeur?.id)
        .filter((id) => id != null),
      sujets: (commission.sujets || [])
        .map((sujet) => sujet?.id)
        .filter((id) => id != null),
    });
    setErreurFormulaire('');
    setDialogCommissionOuvert(true);
  }

  async function soumettreCommission(event) {
    event.preventDefault();
    if (soumissionVerrouillee.current) return;

    const professeurs = [...new Set(formulaireCommission.professeurs)];
    if (!formulaireCommission.dateCommission || !formulaireCommission.heure
        || !formulaireCommission.lieu.trim() || professeurs.length === 0) {
      setErreurFormulaire('Renseignez la date, l’heure, le lieu et au moins un membre.');
      return;
    }

    soumissionVerrouillee.current = true;
    setSoumissionEnCours(true);
    setErreurFormulaire('');
    const modification = Boolean(commissionEnEdition);

    try {
      const donnees = {
        dateCommission: formulaireCommission.dateCommission,
        heure: formulaireCommission.heure,
        lieu: formulaireCommission.lieu.trim(),
        professeurs,
        sujets: [...new Set(formulaireCommission.sujets)],
      };
      if (modification) {
        await modifierCommission(commissionEnEdition.id, donnees);
      } else {
        await creerCommission(donnees);
      }

      setNotification({
        type: 'success',
        message: modification ? 'La commission a été modifiée.' : 'La commission a été créée.',
      });
      setDialogCommissionOuvert(false);
      setCommissionEnEdition(null);
      recharger();
    } catch (cause) {
      setNotification({
        type: 'error',
        message: messageErreur(
          cause,
          modification
            ? 'Impossible de modifier la commission. Vérifiez les membres et réessayez.'
            : 'Impossible de créer la commission. Vérifiez les membres et réessayez.'
        ),
      });
    } finally {
      soumissionVerrouillee.current = false;
      setSoumissionEnCours(false);
    }
  }

  const colonnes = [
    {
      cle: 'dateCommission',
      libelle: 'Date',
      rendu: (commission) => (
        <Typography variant="body2" sx={{ fontWeight: 600 }}>{formaterDate(commission.dateCommission)}</Typography>
      ),
    },
    {
      cle: 'heure',
      libelle: 'Heure',
      rendu: (commission) => formaterHeure(commission.heure),
    },
    { cle: 'lieu', libelle: 'Lieu', rendu: (commission) => commission.lieu || '—' },
    {
      cle: 'professeurs',
      libelle: 'Membres',
      rendu: (commission) => (
        <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: 'wrap' }}>
          {(commission.professeurs || []).length > 0
            ? commission.professeurs.map((professeur, index) => (
              <Chip
                key={professeur.id ?? `${nomProfesseur(professeur)}-${index}`}
                size="small"
                variant="outlined"
                label={nomProfesseur(professeur)}
              />
            ))
            : <Typography variant="body2" color="text.secondary">Non renseigné</Typography>}
        </Stack>
      ),
    },
    {
      cle: 'sujets',
      libelle: 'Sujets référencés',
      rendu: (commission) => (
        <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: 'wrap' }}>
          {(commission.sujets || []).length > 0
            ? commission.sujets.map((sujet, index) => (
              <Chip
                key={sujet.id ?? `${sujet.titre}-${index}`}
                size="small"
                color="primary"
                variant="outlined"
                label={sujet.titre || `Référence ${sujet.id}`}
                sx={{ height: 'auto', minHeight: 26, '& .MuiChip-label': { whiteSpace: 'normal', py: 0.5 } }}
              />
            ))
            : <Typography variant="body2" color="text.secondary">Aucun sujet référencé</Typography>}
        </Stack>
      ),
    },
    {
      cle: 'actions',
      libelle: 'Actions',
      rendu: (commission) => (
        <Stack direction="row" spacing={0.5}>
          <Tooltip title="Modifier cette commission">
            <IconButton
              aria-label={`Modifier la commission du ${formaterDate(commission.dateCommission)}`}
              disabled={suppressionEnCours || soumissionEnCours}
              onClick={() => ouvrirModificationCommission(commission)}
            >
              <EditOutlinedIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Supprimer cette commission">
            <span>
              <IconButton
                color="error"
                aria-label={`Supprimer la commission du ${formaterDate(commission.dateCommission)}`}
                disabled={suppressionEnCours || soumissionEnCours}
                onClick={() => setCommissionASupprimer(commission)}
              >
                <DeleteOutlineOutlinedIcon />
              </IconButton>
            </span>
          </Tooltip>
        </Stack>
      ),
    },
  ];

  return (
    <PageLabo
      icone={<EventNoteOutlinedIcon />}
      titre="Commissions"
      description="Planifiez les commissions : date, lieu, membres et sujets examinés."
      actions={(
        <Button
          disabled={!professeursDisponibles.length || chargement}
          variant="contained"
          startIcon={<AddOutlinedIcon />}
          onClick={ouvrirCreationCommission}
        >
          Créer une commission
        </Button>
      )}
    >
      {erreurChargement && (
        <Alert severity="error" action={<Button color="inherit" size="small" onClick={recharger}>Réessayer</Button>}>
          {erreurChargement}
        </Alert>
      )}
      <TableauFiltrable
        colonnes={colonnes}
        lignes={commissions}
        chargement={chargement}
        texte={texteCommission}
        placeholder="Lieu, membre ou sujet"
        filtres={FILTRES}
        messageVide="Aucune commission n’est enregistrée pour ce laboratoire."
      />

      <Dialog
        open={dialogCommissionOuvert}
        onClose={() => {
          if (!soumissionEnCours) setDialogCommissionOuvert(false);
        }}
        maxWidth="sm"
        fullWidth
        aria-labelledby="commission-formulaire-titre"
      >
        <Box component="form" onSubmit={soumettreCommission}>
          <DialogTitle id="commission-formulaire-titre">
            {commissionEnEdition ? 'Modifier la commission' : 'Créer une commission'}
          </DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              <TextField
                label="Date"
                type="date"
                value={formulaireCommission.dateCommission}
                onChange={(event) => setFormulaireCommission((valeur) => ({
                  ...valeur,
                  dateCommission: event.target.value,
                }))}
                slotProps={{ inputLabel: { shrink: true } }}
                required
                fullWidth
              />
              <TextField
                label="Heure"
                type="time"
                value={formulaireCommission.heure}
                onChange={(event) => setFormulaireCommission((valeur) => ({
                  ...valeur,
                  heure: event.target.value,
                }))}
                slotProps={{ inputLabel: { shrink: true } }}
                required
                fullWidth
              />
              <TextField
                label="Lieu"
                value={formulaireCommission.lieu}
                onChange={(event) => setFormulaireCommission((valeur) => ({
                  ...valeur,
                  lieu: event.target.value,
                }))}
                required
                fullWidth
              />
              <FormControl fullWidth required error={Boolean(erreurFormulaire) && !formulaireCommission.professeurs.length}>
                <InputLabel id="commission-professeurs-label">Membres de la commission</InputLabel>
                <Select
                  labelId="commission-professeurs-label"
                  multiple
                  value={formulaireCommission.professeurs}
                  label="Membres de la commission"
                  onChange={(event) => {
                    const selection = event.target.value;
                    setFormulaireCommission((valeur) => ({
                      ...valeur,
                      professeurs: typeof selection === 'string'
                        ? selection.split(',').map(Number)
                        : selection,
                    }));
                  }}
                  renderValue={(selection) => selection
                    .map((id) => nomProfesseur(professeursParId.get(id)))
                    .join(', ')}
                >
                  {professeursDisponibles.map((professeur) => (
                    <MenuItem key={professeur.id} value={professeur.id}>
                      <Checkbox checked={formulaireCommission.professeurs.includes(professeur.id)} />
                      <ListItemText primary={nomProfesseur(professeur)} />
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>
                  Professeurs du laboratoire. Les directeurs des sujets choisis ci-dessous sont ajoutés automatiquement.
                </FormHelperText>
              </FormControl>
              <FormControl fullWidth>
                <InputLabel id="commission-sujets-label">Sujets examinés</InputLabel>
                <Select
                  labelId="commission-sujets-label"
                  multiple
                  value={formulaireCommission.sujets}
                  label="Sujets examinés"
                  onChange={(event) => {
                    const selection = event.target.value;
                    setFormulaireCommission((valeur) => ({
                      ...valeur,
                      sujets: typeof selection === 'string'
                        ? selection.split(',').map(Number)
                        : selection,
                    }));
                  }}
                  renderValue={(selection) => selection
                    .map((id) => sujetsLabo.find((sujet) => sujet.id === id)?.titre || `Sujet ${id}`)
                    .join(', ')}
                >
                  {sujetsLabo.map((sujet) => (
                    <MenuItem key={sujet.id} value={sujet.id}>
                      <Checkbox checked={formulaireCommission.sujets.includes(sujet.id)} />
                      <ListItemText
                        primary={sujet.titre}
                        secondary={sujet.professeur ? nomProfesseur(sujet.professeur) : null}
                      />
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>
                  Les candidats ayant postulé à ces sujets seront examinés par la commission.
                </FormHelperText>
              </FormControl>
              {erreurFormulaire && <Alert severity="error">{erreurFormulaire}</Alert>}
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button
              onClick={() => setDialogCommissionOuvert(false)}
              disabled={soumissionEnCours}
            >
              Annuler
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={soumissionEnCours || !professeursDisponibles.length}
              startIcon={soumissionEnCours ? <CircularProgress size={18} color="inherit" /> : null}
            >
              {soumissionEnCours ? 'Enregistrement…' : 'Enregistrer'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Dialog
        open={Boolean(commissionASupprimer)}
        onClose={() => {
          if (!suppressionEnCours) setCommissionASupprimer(null);
        }}
        maxWidth="xs"
        fullWidth
        aria-labelledby="suppression-commission-titre"
        aria-describedby="suppression-commission-description"
      >
        <DialogTitle id="suppression-commission-titre">Supprimer la commission ?</DialogTitle>
        <DialogContent>
          <DialogContentText id="suppression-commission-description">
            {commissionASupprimer
              ? `La commission du ${formaterDate(commissionASupprimer.dateCommission)} à ${formaterHeure(commissionASupprimer.heure)} sera supprimée. La suppression est refusée si des candidats y sont déjà associés.`
              : ''}
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={() => setCommissionASupprimer(null)}
            disabled={suppressionEnCours}
          >
            Annuler
          </Button>
          <Button
            onClick={confirmerSuppression}
            variant="contained"
            color="error"
            disabled={suppressionEnCours}
            startIcon={suppressionEnCours ? <CircularProgress size={18} color="inherit" /> : null}
            autoFocus
          >
            {suppressionEnCours ? 'Suppression…' : 'Supprimer'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(notification)}
        autoHideDuration={6000}
        onClose={() => setNotification(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        {notification && (
          <Alert
            severity={notification.type}
            variant="filled"
            onClose={() => setNotification(null)}
            sx={{ width: '100%' }}
          >
            {notification.message}
          </Alert>
        )}
      </Snackbar>
    </PageLabo>
  );
}
