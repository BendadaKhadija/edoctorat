import { useEffect, useMemo, useState } from 'react';

import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlineOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { messageErreur } from '../../api/axios';
import {
  creerSujetProfesseur,
  getFormationsDoctorales,
  getProfesseurs,
  getSujetsProfesseur,
  modifierSujetProfesseur,
  supprimerSujetProfesseur,
} from '../../api/professeurApi';
import ConfirmDialog from '../../components/ConfirmDialog';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import SelectCoDirecteur from './SelectCoDirecteur';
import { PageProfesseur } from './PageProfesseur';

const vide = { titre: '', description: '', formationDoctoraleId: '', coDirecteurId: '' };

export default function Sujets() {
  const [sujets, setSujets] = useState([]);
  const [formations, setFormations] = useState([]);
  const [professeurs, setProfesseurs] = useState([]);
  const [count, setCount] = useState(0);
  const [limit, setLimit] = useState(10);
  const [offset, setOffset] = useState(0);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  const [rechargement, setRechargement] = useState(0);
  const [dialogOuvert, setDialogOuvert] = useState(false);
  const [enEdition, setEnEdition] = useState(null);
  const [formulaire, setFormulaire] = useState(vide);
  const [erreurFormulaire, setErreurFormulaire] = useState('');
  const [soumission, setSoumission] = useState(false);
  const [aSupprimer, setASupprimer] = useState(null);
  const [suppression, setSuppression] = useState(false);
  const [notification, setNotification] = useState('');

  useEffect(() => {
    const controleur = new AbortController();
    let actif = true;
    setChargement(true);
    Promise.all([
      getSujetsProfesseur(limit, offset, controleur.signal),
      getFormationsDoctorales(50, 0, controleur.signal),
      getProfesseurs(controleur.signal),
    ]).then(([page, formationsPage, listeProfesseurs]) => {
      if (!actif) return;
      setSujets(Array.isArray(page?.results) ? page.results : []);
      setCount(Number.isInteger(page?.count) ? page.count : 0);
      setFormations(Array.isArray(formationsPage?.results) ? formationsPage.results : []);
      setProfesseurs(listeProfesseurs);
      setErreur('');
    }).catch((cause) => {
      if (!actif || cause?.code === 'ERR_CANCELED') return;
      setSujets([]);
      setCount(0);
      setErreur(messageErreur(cause, 'Impossible de charger vos sujets.'));
    }).finally(() => {
      if (actif) setChargement(false);
    });
    return () => {
      actif = false;
      controleur.abort();
    };
  }, [limit, offset, rechargement]);

  const colonnes = useMemo(() => [
    { cle: 'titre', libelle: 'Sujet' },
    {
      cle: 'formationDoctorale',
      libelle: 'Formation doctorale',
      rendu: (sujet) => sujet.formationDoctorale?.titre || '—',
    },
    {
      cle: 'publier',
      libelle: 'Statut',
      rendu: (sujet) => sujet.publier ? 'Publié' : 'Brouillon',
    },
    {
      cle: 'actions',
      libelle: 'Actions',
      rendu: (sujet) => (sujet.modifiable ? (
        <Stack direction="row">
          <IconButton
            aria-label={`Modifier ${sujet.titre}`}
            onClick={() => {
              setEnEdition(sujet);
              setFormulaire({
                titre: sujet.titre || '',
                description: sujet.description || '',
                formationDoctoraleId: sujet.formationDoctorale?.id || '',
                coDirecteurId: sujet.coDirecteur?.id || '',
              });
              setErreurFormulaire('');
              setDialogOuvert(true);
            }}
          >
            <EditOutlinedIcon />
          </IconButton>
          <IconButton
            aria-label={`Supprimer ${sujet.titre}`}
            color="error"
            onClick={() => setASupprimer(sujet)}
          >
            <DeleteOutlineIcon />
          </IconButton>
        </Stack>
      ) : <Chip size="small" variant="outlined" label="Co-direction" />),
    },
  ], []);

  function ouvrirCreation() {
    setEnEdition(null);
    setFormulaire(vide);
    setErreurFormulaire('');
    setDialogOuvert(true);
  }

  async function soumettre(event) {
    event.preventDefault();
    if (!formulaire.titre.trim() || !formulaire.formationDoctoraleId) {
      setErreurFormulaire('Renseignez le titre et la formation doctorale.');
      return;
    }
    setSoumission(true);
    setErreurFormulaire('');
    const donnees = {
      titre: formulaire.titre.trim(),
      description: formulaire.description.trim(),
      formationDoctoraleId: Number(formulaire.formationDoctoraleId),
      coDirecteurId: formulaire.coDirecteurId ? Number(formulaire.coDirecteurId) : null,
      professeurId: null,
    };
    try {
      if (enEdition) await modifierSujetProfesseur(enEdition.id, donnees);
      else await creerSujetProfesseur(donnees);
      setNotification(enEdition ? 'Sujet modifié.' : 'Sujet créé.');
      setDialogOuvert(false);
      setRechargement((valeur) => valeur + 1);
    } catch (cause) {
      setErreurFormulaire(messageErreur(cause, 'Impossible d’enregistrer le sujet.'));
    } finally {
      setSoumission(false);
    }
  }

  async function confirmerSuppression() {
    if (!aSupprimer) return;
    setSuppression(true);
    try {
      await supprimerSujetProfesseur(aSupprimer.id);
      setNotification('Sujet supprimé.');
      setASupprimer(null);
      setRechargement((valeur) => valeur + 1);
    } catch (cause) {
      setErreur(messageErreur(cause, 'Impossible de supprimer le sujet.'));
    } finally {
      setSuppression(false);
    }
  }

  return (
    <PageProfesseur
      icone={<MenuBookOutlinedIcon />}
      titre="Mes sujets"
      description="Proposez et consultez vos sujets à partir des contrats backend autorisés."
    >
      {notification && <Alert severity="success" onClose={() => setNotification('')}>{notification}</Alert>}
      {erreur && <Alert severity="error">{erreur}</Alert>}
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" sx={{ mb: 2 }}>
          <Box>
            <Typography variant="h6" fontWeight={700}>Sujets</Typography>
            <Typography variant="body2" color="text.secondary">
              Les données proviennent du backend et sont liées à votre compte professeur.
            </Typography>
          </Box>
          <Button variant="contained" startIcon={<AddIcon />} onClick={ouvrirCreation}>
            Nouveau sujet
          </Button>
        </Stack>
        <DataTable
          colonnes={colonnes}
          lignes={sujets}
          chargement={chargement}
          messageVide="Aucun sujet associé à votre compte."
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

      <Dialog open={dialogOuvert} onClose={() => !soumission && setDialogOuvert(false)} fullWidth maxWidth="sm">
        <Box component="form" onSubmit={soumettre}>
          <DialogTitle>{enEdition ? 'Modifier le sujet' : 'Créer un sujet'}</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              <TextField
                required
                label="Titre"
                value={formulaire.titre}
                onChange={(event) => setFormulaire((valeur) => ({ ...valeur, titre: event.target.value }))}
              />
              <TextField
                multiline
                minRows={3}
                label="Description"
                value={formulaire.description}
                onChange={(event) => setFormulaire((valeur) => ({ ...valeur, description: event.target.value }))}
              />
              <TextField
                select
                required
                label="Formation doctorale"
                value={formulaire.formationDoctoraleId}
                onChange={(event) => setFormulaire((valeur) => ({
                  ...valeur,
                  formationDoctoraleId: event.target.value,
                }))}
              >
                {formations.map((formation) => (
                  <MenuItem key={formation.id} value={formation.id}>{formation.titre}</MenuItem>
                ))}
              </TextField>
              <SelectCoDirecteur
                professeurs={professeurs}
                actuel={enEdition?.coDirecteur}
                value={formulaire.coDirecteurId}
                onChange={(coDirecteurId) => setFormulaire((valeur) => ({ ...valeur, coDirecteurId }))}
              />
              {erreurFormulaire && <Alert severity="error">{erreurFormulaire}</Alert>}
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDialogOuvert(false)} disabled={soumission}>Annuler</Button>
            <Button type="submit" variant="contained" disabled={soumission}>
              {soumission ? 'Enregistrement…' : 'Enregistrer'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <ConfirmDialog
        ouvert={Boolean(aSupprimer)}
        titre="Supprimer le sujet"
        message="Voulez-vous supprimer ce sujet ?"
        texteConfirmer="Supprimer"
        chargement={suppression}
        onConfirmer={confirmerSuppression}
        onAnnuler={() => setASupprimer(null)}
      />
    </PageProfesseur>
  );
}
