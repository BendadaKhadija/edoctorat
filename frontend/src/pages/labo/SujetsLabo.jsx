import { useEffect, useMemo, useState } from 'react';

import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlineOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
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
  creerSujetLabo,
  getProfesseursLabo,
  getSujetsLabo,
  importerSujetsCsv,
  modifierSujetLabo,
  supprimerSujetLabo,
} from '../../api/laboApi';
import { getFormationsDoctorales } from '../../api/professeurApi';
import ConfirmDialog from '../../components/ConfirmDialog';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import FileUpload from '../../components/FileUpload';
import SelectCoDirecteur from '../professeur/SelectCoDirecteur';

export default function SujetsLabo() {
  const [sujets, setSujets] = useState([]);
  const [professeurs, setProfesseurs] = useState([]);
  const [formations, setFormations] = useState([]);
  const [count, setCount] = useState(0);
  const [limit, setLimit] = useState(10);
  const [offset, setOffset] = useState(0);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  const [rechargement, setRechargement] = useState(0);
  const [dialogOuvert, setDialogOuvert] = useState(false);
  const [enEdition, setEnEdition] = useState(null);
  const [formulaire, setFormulaire] = useState({
    titre: '',
    description: '',
    formationDoctoraleId: '',
    professeurId: '',
    coDirecteurId: '',
  });
  const [erreurFormulaire, setErreurFormulaire] = useState('');
  const [soumission, setSoumission] = useState(false);
  const [aSupprimer, setASupprimer] = useState(null);
  const [csv, setCsv] = useState(null);
  const [importEnCours, setImportEnCours] = useState(false);
  const [notification, setNotification] = useState('');

  useEffect(() => {
    const controleur = new AbortController();
    let actif = true;
    setChargement(true);
    Promise.all([
      getSujetsLabo(limit, offset, controleur.signal),
      getProfesseursLabo(50, 0, controleur.signal),
      getFormationsDoctorales(50, 0, controleur.signal),
    ]).then(([page, professeursPage, formationsPage]) => {
      if (!actif) return;
      setSujets(Array.isArray(page?.results) ? page.results : []);
      setCount(Number.isInteger(page?.count) ? page.count : 0);
      setProfesseurs(Array.isArray(professeursPage?.results) ? professeursPage.results : []);
      setFormations(Array.isArray(formationsPage?.results) ? formationsPage.results : []);
      setErreur('');
    }).catch((cause) => {
      if (!actif || cause?.code === 'ERR_CANCELED') return;
      setSujets([]);
      setCount(0);
      setErreur(messageErreur(cause, 'Impossible de charger les sujets du laboratoire.'));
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
      cle: 'professeur',
      libelle: 'Professeur',
      rendu: (sujet) => [sujet.professeur?.prenom, sujet.professeur?.nom].filter(Boolean).join(' ') || '—',
    },
    {
      cle: 'formationDoctorale',
      libelle: 'Formation',
      rendu: (sujet) => sujet.formationDoctorale?.titre || '—',
    },
    {
      cle: 'actions',
      libelle: 'Actions',
      rendu: (sujet) => (
        <Stack direction="row">
          <IconButton aria-label={`Modifier ${sujet.titre}`} onClick={() => {
            setEnEdition(sujet);
            setFormulaire({
              titre: sujet.titre || '',
              description: sujet.description || '',
              formationDoctoraleId: sujet.formationDoctorale?.id || '',
              professeurId: sujet.professeur?.id || '',
              coDirecteurId: sujet.coDirecteur?.id || '',
            });
            setDialogOuvert(true);
          }}>
            <EditOutlinedIcon />
          </IconButton>
          <IconButton aria-label={`Supprimer ${sujet.titre}`} color="error" onClick={() => setASupprimer(sujet)}>
            <DeleteOutlineIcon />
          </IconButton>
        </Stack>
      ),
    },
  ], []);

  async function soumettre(event) {
    event.preventDefault();
    if (!formulaire.titre.trim() || !formulaire.formationDoctoraleId || !formulaire.professeurId) {
      setErreurFormulaire('Renseignez le titre, la formation doctorale et le professeur.');
      return;
    }
    setSoumission(true);
    setErreurFormulaire('');
    const donnees = {
      titre: formulaire.titre.trim(),
      description: formulaire.description.trim(),
      formationDoctoraleId: Number(formulaire.formationDoctoraleId),
      professeurId: Number(formulaire.professeurId),
      coDirecteurId: formulaire.coDirecteurId ? Number(formulaire.coDirecteurId) : null,
    };
    try {
      if (enEdition) await modifierSujetLabo(enEdition.id, donnees);
      else await creerSujetLabo(donnees);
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
    try {
      await supprimerSujetLabo(aSupprimer.id);
      setASupprimer(null);
      setRechargement((valeur) => valeur + 1);
    } catch (cause) {
      setErreur(messageErreur(cause, 'Impossible de supprimer le sujet.'));
    }
  }

  async function importerCsv() {
    if (!csv) return;
    setImportEnCours(true);
    setErreur('');
    try {
      const resultat = await importerSujetsCsv(csv);
      setNotification(`${resultat.importes} sujet(s) importé(s).`);
      setCsv(null);
      setRechargement((valeur) => valeur + 1);
    } catch (cause) {
      setErreur(messageErreur(cause, 'Impossible d’importer le fichier CSV.'));
    } finally {
      setImportEnCours(false);
    }
  }

  return (
    <Stack spacing={3}>
      <Paper component="header" variant="outlined" sx={{ p: 3 }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <MenuBookOutlinedIcon color="primary" />
          <Box>
            <Typography variant="h4" fontWeight={750}>Sujets du laboratoire</Typography>
            <Typography color="text.secondary">
              Création et consultation limitées aux professeurs du laboratoire.
            </Typography>
          </Box>
        </Stack>
      </Paper>
      {notification && <Alert severity="success" onClose={() => setNotification('')}>{notification}</Alert>}
      {erreur && <Alert severity="error">{erreur}</Alert>}
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>
          Import CSV
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Entêtes requis : titre,formationDoctoraleId,professeurId (facultatifs : description,coDirecteurId)
        </Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
          <FileUpload
            libelle="Choisir un fichier CSV"
            accept=".csv"
            fichier={csv}
            onChange={setCsv}
            tailleMaxMo={5}
          />
          <Button
            variant="contained"
            disabled={!csv || importEnCours}
            onClick={importerCsv}
          >
            {importEnCours ? 'Import…' : 'Importer'}
          </Button>
        </Stack>
      </Paper>
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" sx={{ mb: 2 }}>
          <Typography variant="h6" fontWeight={700}>Registre des sujets</Typography>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => {
            setEnEdition(null);
            setFormulaire({ titre: '', description: '', formationDoctoraleId: '', professeurId: '', coDirecteurId: '' });
            setErreurFormulaire('');
            setDialogOuvert(true);
          }}>
            Nouveau sujet
          </Button>
        </Stack>
        <DataTable
          colonnes={colonnes}
          lignes={sujets}
          chargement={chargement}
          messageVide="Aucun sujet enregistré pour ce laboratoire."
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
              <TextField required label="Titre" value={formulaire.titre}
                onChange={(event) => setFormulaire((value) => ({ ...value, titre: event.target.value }))} />
              <TextField multiline minRows={3} label="Description" value={formulaire.description}
                onChange={(event) => setFormulaire((value) => ({ ...value, description: event.target.value }))} />
              <TextField select required label="Professeur" value={formulaire.professeurId}
                onChange={(event) => setFormulaire((value) => ({ ...value, professeurId: event.target.value }))}>
                {professeurs.map((professeur) => (
                  <MenuItem key={professeur.id} value={professeur.id}>
                    {[professeur.prenom, professeur.nom].filter(Boolean).join(' ') || `Professeur ${professeur.id}`}
                  </MenuItem>
                ))}
              </TextField>
              <SelectCoDirecteur
                professeurs={professeurs.filter((p) => p.id !== Number(formulaire.professeurId))}
                actuel={enEdition?.coDirecteur}
                value={formulaire.coDirecteurId}
                onChange={(coDirecteurId) => setFormulaire((value) => ({ ...value, coDirecteurId }))}
              />
              <TextField select required label="Formation doctorale" value={formulaire.formationDoctoraleId}
                onChange={(event) => setFormulaire((value) => ({ ...value, formationDoctoraleId: event.target.value }))}>
                {formations.map((formation) => (
                  <MenuItem key={formation.id} value={formation.id}>{formation.titre}</MenuItem>
                ))}
              </TextField>
              {erreurFormulaire && <Alert severity="error">{erreurFormulaire}</Alert>}
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDialogOuvert(false)} disabled={soumission}>Annuler</Button>
            <Button type="submit" variant="contained" disabled={soumission || !professeurs.length}>
              {soumission ? 'Enregistrement…' : 'Enregistrer'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
      <ConfirmDialog
        ouvert={Boolean(aSupprimer)}
        titre="Supprimer le sujet"
        message="Voulez-vous supprimer ce sujet du laboratoire ?"
        texteConfirmer="Supprimer"
        danger
        onConfirmer={confirmerSuppression}
        onAnnuler={() => setASupprimer(null)}
      />
    </Stack>
  );
}
