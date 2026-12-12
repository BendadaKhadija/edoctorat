import { useEffect, useMemo, useState } from 'react';
import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/DeleteOutlined';
import EditIcon from '@mui/icons-material/EditOutlined';

import Alert from '../../components/Alert';
import ConfirmDialog from '../../components/ConfirmDialog';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import useListePaginee from '../../hooks/useListePaginee';
import {
  creerCommission,
  getCommissionsLabo,
  getProfesseursLabo,
  messageErreur,
  modifierCommission,
  supprimerCommission,
} from '../../api/commissionApi';

const VIDE = { id: null, dateCommission: '', heure: '', lieu: '', professeurs: [] };
const nom = (p) => `${p.prenom} ${p.nom}`;

export default function Commissions() {
  const liste = useListePaginee(getCommissionsLabo);
  const [message, setMessage] = useState({ type: 'success', texte: '' });
  const [profsLabo, setProfsLabo] = useState([]);
  // Le formulaire ouvert (null = ferme). id null = creation, sinon modification.
  const [form, setForm] = useState(null);
  const [erreursForm, setErreursForm] = useState({});
  const [aSupprimer, setASupprimer] = useState(null);

  // Professeurs du labo (endpoint de Personne 4). S'il n'est pas encore pret, on garde une liste vide.
  useEffect(() => {
    getProfesseursLabo().then(setProfsLabo).catch(() => setProfsLabo([]));
  }, []);

  // Choix possibles : les profs du labo + les membres deja presents dans les commissions affichees
  const choixProfs = useMemo(() => {
    const parId = new Map();
    [...profsLabo, ...liste.lignes.flatMap((c) => c.professeurs)].forEach((p) => parId.set(p.id, p));
    return [...parId.values()];
  }, [profsLabo, liste.lignes]);

  const ouvrirCreation = () => {
    setErreursForm({});
    setForm(VIDE);
  };

  const ouvrirModification = (c) => {
    setErreursForm({});
    setForm({ id: c.id, dateCommission: c.dateCommission, heure: c.heure.slice(0, 5), lieu: c.lieu, professeurs: c.professeurs });
  };

  const enregistrer = () => {
    const corps = {
      dateCommission: form.dateCommission || null,
      heure: form.heure || null,
      lieu: form.lieu,
      professeurs: form.professeurs.map((p) => p.id),
    };
    const requete = form.id ? modifierCommission(form.id, corps) : creerCommission(corps);
    requete
      .then(() => {
        setMessage({ type: 'success', texte: form.id ? 'Commission modifiee.' : 'Commission creee.' });
        setForm(null);
        liste.recharger();
      })
      .catch((e) => {
        setErreursForm(e?.response?.data?.errors ?? {});
        setMessage({ type: 'error', texte: messageErreur(e, "L'enregistrement a echoue.") });
      });
  };

  const supprimer = () => {
    supprimerCommission(aSupprimer.id)
      .then(() => {
        setMessage({ type: 'success', texte: 'Commission supprimee.' });
        liste.recharger();
      })
      .catch((e) => setMessage({ type: 'error', texte: messageErreur(e, 'La suppression a echoue.') }))
      .finally(() => setASupprimer(null));
  };

  const colonnes = [
    { cle: 'dateCommission', libelle: 'Date' },
    { cle: 'heure', libelle: 'Heure', rendu: (c) => c.heure?.slice(0, 5) },
    { cle: 'lieu', libelle: 'Lieu' },
    { cle: 'professeurs', libelle: 'Membres', rendu: (c) => c.professeurs.map(nom).join(', ') },
    { cle: 'sujets', libelle: 'Sujets', rendu: (c) => c.sujets.length },
    {
      cle: 'actions',
      libelle: '',
      rendu: (c) => (
        <>
          <IconButton size="small" onClick={() => ouvrirModification(c)} aria-label="Modifier">
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" color="error" onClick={() => setASupprimer(c)} aria-label="Supprimer">
            <DeleteIcon fontSize="small" />
          </IconButton>
        </>
      ),
    },
  ];

  return (
    <Paper sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5" sx={{ flexGrow: 1 }}>Commissions du laboratoire</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={ouvrirCreation}>Nouvelle commission</Button>
      </Box>

      <Alert type="error" message={liste.erreur} />
      <Alert type={message.type} message={message.texte} onFermer={() => setMessage({ ...message, texte: '' })} />

      <DataTable colonnes={colonnes} lignes={liste.lignes} chargement={liste.chargement} messageVide="Aucune commission." />
      <Pagination count={liste.count} limit={liste.limit} offset={liste.offset} onChange={liste.changerPage} />

      <Modal
        ouvert={form !== null}
        titre={form?.id ? 'Modifier la commission' : 'Nouvelle commission'}
        onFermer={() => setForm(null)}
        actions={
          <>
            <Button onClick={() => setForm(null)}>Annuler</Button>
            <Button variant="contained" onClick={enregistrer}>Enregistrer</Button>
          </>
        }
      >
        {form && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="Date"
                type="date"
                value={form.dateCommission}
                onChange={(e) => setForm({ ...form, dateCommission: e.target.value })}
                error={Boolean(erreursForm.dateCommission)}
                helperText={erreursForm.dateCommission}
                slotProps={{ inputLabel: { shrink: true } }}
                fullWidth
              />
              <TextField
                label="Heure"
                type="time"
                value={form.heure}
                onChange={(e) => setForm({ ...form, heure: e.target.value })}
                error={Boolean(erreursForm.heure)}
                helperText={erreursForm.heure}
                slotProps={{ inputLabel: { shrink: true } }}
                fullWidth
              />
            </Box>
            <TextField
              label="Lieu"
              value={form.lieu}
              onChange={(e) => setForm({ ...form, lieu: e.target.value })}
              error={Boolean(erreursForm.lieu)}
              helperText={erreursForm.lieu}
              fullWidth
            />
            <Autocomplete
              multiple
              options={choixProfs}
              value={form.professeurs}
              onChange={(e, valeur) => setForm({ ...form, professeurs: valeur })}
              getOptionLabel={nom}
              isOptionEqualToValue={(a, b) => a.id === b.id}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Membres de la commission"
                  error={Boolean(erreursForm.professeurs)}
                  helperText={erreursForm.professeurs}
                />
              )}
            />
          </Box>
        )}
      </Modal>

      <ConfirmDialog
        ouvert={aSupprimer !== null}
        titre="Supprimer la commission"
        message={aSupprimer ? `Supprimer la commission du ${aSupprimer.dateCommission} (${aSupprimer.lieu}) ?` : ''}
        texteConfirmer="Supprimer"
        danger
        onConfirmer={supprimer}
        onAnnuler={() => setASupprimer(null)}
      />
    </Paper>
  );
}
