import { useEffect, useMemo, useRef, useState } from 'react';

import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Paper from '@mui/material/Paper';
import Snackbar from '@mui/material/Snackbar';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import EventNoteOutlinedIcon from '@mui/icons-material/EventNoteOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import RefreshOutlinedIcon from '@mui/icons-material/RefreshOutlined';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import Checkbox from '@mui/material/Checkbox';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import InputLabel from '@mui/material/InputLabel';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';

import { messageErreur } from '../../api/axios';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import {
  creerCommission,
  getCommissions,
  getProfesseursLabo,
  getSujetsLabo,
  modifierCommission,
  supprimerCommission,
} from '../../api/laboApi';
import { chargerToutesLesPages } from '../professeur/pagination';

const LIMITE_INITIALE = 10;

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

function Statistique({ titre, valeur, description, icone }) {
  return (
    <Card variant="outlined" sx={{ height: '100%' }}>
      <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
          <Box>
            <Typography variant="body2" color="text.secondary">{titre}</Typography>
            <Typography variant="h4" fontWeight={750} color="primary.main" sx={{ mt: 1 }}>
              {valeur}
            </Typography>
            <Typography variant="caption" color="text.secondary">{description}</Typography>
          </Box>
          <Avatar
            variant="rounded"
            sx={{ bgcolor: 'action.hover', color: 'primary.main', width: 44, height: 44 }}
          >
            {icone}
          </Avatar>
        </Stack>
      </CardContent>
    </Card>
  );
}

export default function CommissionsDirecteur() {
  const [commissions, setCommissions] = useState([]);
  const [count, setCount] = useState(null);
  const [limit, setLimit] = useState(LIMITE_INITIALE);
  const [offset, setOffset] = useState(0);
  const [rechargement, setRechargement] = useState(0);
  const [chargement, setChargement] = useState(true);
  const [erreurChargement, setErreurChargement] = useState('');
  const [recherche, setRecherche] = useState('');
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
    let actif = true;

    getCommissions(limit, offset, controleur.signal)
      .then((reponse) => {
        const total = Number(reponse?.count);
        if (!Array.isArray(reponse?.results) || reponse?.count == null
            || !Number.isInteger(total) || total < 0) {
          throw new Error('La réponse des commissions ne respecte pas le format paginé attendu.');
        }
        if (actif) {
          setCommissions(reponse.results);
          setCount(total);
          setErreurChargement('');
        }
      })
      .catch((cause) => {
        if (!actif || cause?.code === 'ERR_CANCELED') return;
        setCommissions([]);
        setCount(null);
        const detail = cause instanceof Error ? cause.message : 'Réessayez dans quelques instants.';
        setErreurChargement(messageErreur(cause, `Impossible de charger les commissions. ${detail}`));
      })
      .finally(() => {
        if (actif) setChargement(false);
      });

    return () => {
      actif = false;
      controleur.abort();
    };
  }, [limit, offset, rechargement]);

  const commissionsFiltrees = useMemo(() => {
    const terme = recherche.trim().toLocaleLowerCase('fr');
    if (!terme) return commissions;

    return commissions.filter((commission) => {
      const professeurs = (commission.professeurs || []).map(nomProfesseur).join(' ');
      const sujets = (commission.sujets || []).map((sujet) => sujet?.titre || '').join(' ');
      const valeurs = [
        formaterDate(commission.dateCommission),
        commission.heure,
        commission.lieu,
        professeurs,
        sujets,
      ];
      return valeurs.some((valeur) => String(valeur || '').toLocaleLowerCase('fr').includes(terme));
    });
  }, [commissions, recherche]);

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
  }, []);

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

  const sujetsPage = useMemo(() => {
    const identifiants = new Set();
    commissions.forEach((commission) => {
      (commission.sujets || []).forEach((sujet) => {
        if (sujet?.id != null) identifiants.add(sujet.id);
      });
    });
    return identifiants.size;
  }, [commissions]);
  const statistiquesIndisponibles = chargement || Boolean(erreurChargement) || count === null;
  const nombreVisible = statistiquesIndisponibles ? '—' : commissionsFiltrees.length;
  const nombreCharge = statistiquesIndisponibles ? '—' : commissions.length;
  const totalGlobal = erreurChargement ? '—' : count ?? '—';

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

      if (commissions.length === 1 && offset > 0) {
        setChargement(true);
        setErreurChargement('');
        setOffset(Math.max(0, offset - limit));
      } else {
        setChargement(true);
        setErreurChargement('');
        setRechargement((valeur) => valeur + 1);
      }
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
      setErreurFormulaire('Renseignez la date, l’heure, le lieu et au moins un membre vérifié.');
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
      setChargement(true);
      setErreurChargement('');

      const nouvelOffset = !modification && count !== null
        ? Math.floor(count / limit) * limit
        : offset;
      if (nouvelOffset !== offset) setOffset(nouvelOffset);
      else setRechargement((valeur) => valeur + 1);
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
        <Typography variant="body2" fontWeight={600}>{formaterDate(commission.dateCommission)}</Typography>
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
        <Stack direction="row" spacing={0.75} useFlexGap flexWrap="wrap">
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
        <Stack direction="row" spacing={0.75} useFlexGap flexWrap="wrap">
          {(commission.sujets || []).length > 0
            ? commission.sujets.map((sujet, index) => (
              <Chip
                key={sujet.id ?? `${sujet.titre}-${index}`}
                size="small"
                color="primary"
                variant="outlined"
                label={sujet.titre || `Référence ${sujet.id}`}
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

  const messageVide = erreurChargement
    ? 'Les commissions ne sont pas disponibles pour le moment.'
    : recherche.trim()
      ? 'Aucune commission chargée ne correspond à cette recherche.'
      : 'Aucune commission n’est enregistrée pour ce laboratoire.';

  return (
    <Stack spacing={{ xs: 2, md: 3 }}>
      <Paper
        component="header"
        variant="outlined"
        sx={{
          p: { xs: 2, sm: 2.5, md: 3 },
          borderLeft: { xs: 0, sm: 4 },
          borderLeftColor: { sm: 'primary.main' },
        }}
      >
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          alignItems={{ sm: 'center' }}
          justifyContent="space-between"
        >
          <Stack direction="row" spacing={2} alignItems="center">
            <Avatar variant="rounded" sx={{ width: 52, height: 52, bgcolor: 'primary.main' }}>
              <EventNoteOutlinedIcon />
            </Avatar>
            <Box>
              <Typography variant="overline" color="primary.main" fontWeight={800} letterSpacing={1}>
                USMBA · ESPACE LABORATOIRE
              </Typography>
              <Typography component="h1" variant="h4" fontWeight={750} sx={{ fontSize: { xs: '1.55rem', sm: '2rem' } }}>
                Commissions du laboratoire
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                Consultez le calendrier, les membres et les sujets référencés par commission.
              </Typography>
            </Box>
          </Stack>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
            <Tooltip title={professeursDisponibles.length
              ? 'Créer une commission avec des membres déjà référencés dans les commissions chargées.'
              : 'Aucun membre vérifié n’est disponible dans les commissions chargées.'}
            >
              <span>
                <Button
                  disabled={!professeursDisponibles.length || chargement || Boolean(erreurChargement)}
                  variant="contained"
                  startIcon={<AddOutlinedIcon />}
                  onClick={ouvrirCreationCommission}
                >
                  Créer une commission
                </Button>
              </span>
            </Tooltip>
            <Button
              variant="outlined"
              startIcon={<RefreshOutlinedIcon />}
              onClick={() => {
                setChargement(true);
                setErreurChargement('');
                setRechargement((valeur) => valeur + 1);
              }}
              disabled={chargement}
            >
              Actualiser
            </Button>
          </Stack>
        </Stack>
      </Paper>

      <Alert severity="info">
        <AlertTitle>Gestion des commissions</AlertTitle>
        La création et la modification utilisent les endpoints du backend. Les membres proposés proviennent uniquement
        des commissions chargées pour ce laboratoire; le backend vérifie à nouveau leur appartenance avant d’enregistrer.
        En l’absence de membre vérifié, la création reste désactivée. Aucun identifiant n’est inventé.
      </Alert>

      {erreurChargement && (
        <Alert
          severity="error"
          action={(
            <Button
              color="inherit"
              size="small"
              onClick={() => {
                setChargement(true);
                setErreurChargement('');
                setRechargement((valeur) => valeur + 1);
              }}
            >
              Réessayer
            </Button>
          )}
        >
          {erreurChargement}
        </Alert>
      )}

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Statistique
            titre="Commissions du laboratoire"
            valeur={totalGlobal}
            description="Total renvoyé par le backend"
            icone={<EventNoteOutlinedIcon />}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Statistique
            titre="Commissions chargées"
            valeur={nombreCharge}
            description="Sur la page actuelle"
            icone={<GroupsOutlinedIcon />}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Statistique
            titre="Sujets référencés"
            valeur={statistiquesIndisponibles ? '—' : sujetsPage}
            description="Sujets distincts sur la page actuelle"
            icone={<MenuBookOutlinedIcon />}
          />
        </Grid>
      </Grid>

      <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          alignItems={{ sm: 'center' }}
          justifyContent="space-between"
          sx={{ p: { xs: 1.5, sm: 2 } }}
        >
          <Box>
            <Typography variant="h6" fontWeight={700}>Registre des commissions</Typography>
            <Typography variant="body2" color="text.secondary">
              La recherche porte sur les commissions déjà chargées pour cette page.
            </Typography>
          </Box>
          <TextField
            value={recherche}
            onChange={(event) => setRecherche(event.target.value)}
            size="small"
            label="Rechercher sur cette page"
            placeholder="Lieu, professeur, sujet…"
            sx={{ width: { xs: '100%', sm: 340 } }}
            helperText="Recherche locale parmi les commissions déjà chargées."
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchOutlinedIcon color="action" />
                </InputAdornment>
              ),
            }}
          />
        </Stack>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={0.75}
          alignItems={{ sm: 'center' }}
          justifyContent="space-between"
          sx={{ px: { xs: 1.5, sm: 2 }, pb: 1.5 }}
        >
          <Typography variant="body2" color="text.secondary" aria-live="polite">
            {chargement
              ? 'Chargement des commissions…'
              : erreurChargement
                ? 'Résultats indisponibles.'
                : `${nombreVisible} résultat(s) visible(s) sur ${commissions.length} commission(s) chargée(s) pour cette page.`}
          </Typography>
          <Chip
            size="small"
            variant="outlined"
            label={`Total global backend : ${totalGlobal}`}
          />
        </Stack>

        <Box sx={{ px: { xs: 1, sm: 2 } }}>
          <DataTable
            colonnes={colonnes}
            lignes={commissionsFiltrees}
            chargement={chargement}
            messageVide={messageVide}
          />
        </Box>
        <Box sx={{ px: { xs: 0.5, sm: 1 } }}>
          <Pagination
            count={count ?? 0}
            limit={limit}
            offset={offset}
            onChange={(nouvelleLimite, nouvelOffset) => {
              setChargement(true);
              setErreurChargement('');
              setLimit(nouvelleLimite);
              setOffset(nouvelOffset);
            }}
            disabled={chargement || count === null || Boolean(erreurChargement)}
          />
        </Box>
      </Paper>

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
                InputLabelProps={{ shrink: true }}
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
                InputLabelProps={{ shrink: true }}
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
              ? `La commission du ${formaterDate(commissionASupprimer.dateCommission)} à ${formaterHeure(commissionASupprimer.heure)} sera supprimée. Le backend peut refuser l’opération si des candidats y sont déjà associés.`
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
    </Stack>
  );
}
