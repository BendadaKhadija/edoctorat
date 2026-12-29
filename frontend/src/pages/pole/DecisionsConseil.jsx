import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import Alert from '../../components/Alert';
import ConfirmDialog from '../../components/ConfirmDialog';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import useListePaginee from '../../hooks/useListePaginee';
import {
  ajouterDecisionConseil,
  getDecisionsConseil,
  messageErreur,
  supprimerDecisionConseil,
} from '../../api/poleApi';
import { libelleDecision } from './decisions';

const VIDE = { dateConseil: '', reference: '', liste: 'LP', observation: '' };

// Le conseil valide une liste (principale ou d'attente) ; sans decision, le pole ne peut pas la publier.
export default function DecisionsConseil() {
  const liste = useListePaginee(getDecisionsConseil);
  const [message, setMessage] = useState({ type: 'success', texte: '' });
  // Formulaire d'ajout (null = fenetre fermee)
  const [nouvelle, setNouvelle] = useState(null);
  const [erreurs, setErreurs] = useState({});
  // Decision a supprimer (null = pas de confirmation ouverte)
  const [aSupprimer, setASupprimer] = useState(null);

  const enregistrer = () => {
    ajouterDecisionConseil({ ...nouvelle, observation: nouvelle.observation || null })
      .then((d) => {
        setMessage({ type: 'success', texte: `Decision « ${d.reference} » enregistree.` });
        setNouvelle(null);
        setErreurs({});
        liste.recharger();
      })
      .catch((e) => {
        setErreurs(e.response?.data?.errors ?? {});
        setMessage({ type: 'error', texte: messageErreur(e, "L'enregistrement a echoue.") });
      });
  };

  const supprimer = () => {
    supprimerDecisionConseil(aSupprimer.id)
      .then(() => {
        setMessage({ type: 'success', texte: `Decision « ${aSupprimer.reference} » supprimee.` });
        liste.recharger();
      })
      .catch((e) => setMessage({ type: 'error', texte: messageErreur(e, 'La suppression a echoue.') }))
      .finally(() => setASupprimer(null));
  };

  const colonnes = [
    { cle: 'dateConseil', libelle: 'Date du conseil' },
    { cle: 'reference', libelle: 'Reference' },
    {
      cle: 'liste',
      libelle: 'Liste validee',
      rendu: (d) => <Chip label={libelleDecision(d.liste)} color={d.liste === 'LP' ? 'success' : 'warning'} size="small" />,
    },
    { cle: 'observation', libelle: 'Observation', rendu: (d) => d.observation ?? '—' },
    {
      cle: 'actions',
      libelle: '',
      rendu: (d) => (
        <Button size="small" color="error" variant="outlined" onClick={() => setASupprimer(d)}>
          Supprimer
        </Button>
      ),
    },
  ];

  return (
    <Paper sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1, flexWrap: 'wrap' }}>
        <Typography variant="h5" sx={{ flexGrow: 1 }}>Decisions du conseil</Typography>
        <Button variant="contained" onClick={() => { setNouvelle({ ...VIDE }); setErreurs({}); }}>
          Nouvelle decision
        </Button>
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Une liste (principale ou d'attente) ne peut etre publiee qu'apres une decision du conseil qui la valide.
      </Typography>

      <Alert type="error" message={liste.erreur} />
      <Alert type={message.type} message={message.texte} onFermer={() => setMessage({ ...message, texte: '' })} />

      <DataTable colonnes={colonnes} lignes={liste.lignes} chargement={liste.chargement} messageVide="Aucune decision enregistree." />
      <Pagination count={liste.count} limit={liste.limit} offset={liste.offset} onChange={liste.changerPage} />

      <Modal
        ouvert={nouvelle !== null}
        titre="Nouvelle decision du conseil"
        onFermer={() => setNouvelle(null)}
        actions={
          <>
            <Button onClick={() => setNouvelle(null)}>Annuler</Button>
            <Button variant="contained" onClick={enregistrer}>Enregistrer</Button>
          </>
        }
      >
        {nouvelle && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField
              label="Date du conseil"
              type="date"
              value={nouvelle.dateConseil}
              onChange={(e) => setNouvelle({ ...nouvelle, dateConseil: e.target.value })}
              error={Boolean(erreurs.dateConseil)}
              helperText={erreurs.dateConseil}
              slotProps={{ inputLabel: { shrink: true } }}
              required
            />
            <TextField
              label="Reference (numero du PV du conseil)"
              value={nouvelle.reference}
              onChange={(e) => setNouvelle({ ...nouvelle, reference: e.target.value })}
              error={Boolean(erreurs.reference)}
              helperText={erreurs.reference}
              required
            />
            <TextField
              select
              label="Liste validee"
              value={nouvelle.liste}
              onChange={(e) => setNouvelle({ ...nouvelle, liste: e.target.value })}
              error={Boolean(erreurs.liste)}
              helperText={erreurs.liste}
            >
              <MenuItem value="LP">Liste principale</MenuItem>
              <MenuItem value="LA">Liste d'attente</MenuItem>
            </TextField>
            <TextField
              label="Observation"
              value={nouvelle.observation}
              onChange={(e) => setNouvelle({ ...nouvelle, observation: e.target.value })}
              multiline
              minRows={3}
            />
          </Box>
        )}
      </Modal>

      <ConfirmDialog
        ouvert={aSupprimer !== null}
        titre="Supprimer la decision"
        message={aSupprimer ? `Supprimer la decision « ${aSupprimer.reference} » ?` : ''}
        texteConfirmer="Supprimer"
        danger
        onConfirmer={supprimer}
        onAnnuler={() => setASupprimer(null)}
      />
    </Paper>
  );
}
