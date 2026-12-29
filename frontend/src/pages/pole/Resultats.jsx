import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

import Alert from '../../components/Alert';
import ConfirmDialog from '../../components/ConfirmDialog';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import useListePaginee from '../../hooks/useListePaginee';
import { getResultats, messageErreur, publierListeAttente, publierListePrincipale } from '../../api/poleApi';
import { libelleDecision } from './decisions';

const LISTES = {
  principale: { titre: 'Publier la liste principale', action: publierListePrincipale },
  attente: { titre: "Publier la liste d'attente", action: publierListeAttente },
};

export default function Resultats() {
  const liste = useListePaginee(getResultats);
  const [message, setMessage] = useState({ type: 'success', texte: '' });
  // Quelle liste on est en train de confirmer : null, 'principale' ou 'attente'
  const [aConfirmer, setAConfirmer] = useState(null);

  const confirmer = () => {
    LISTES[aConfirmer]
      .action()
      .then((data) => {
        setMessage({ type: 'success', texte: data.message });
        liste.recharger();
      })
      .catch((e) => setMessage({ type: 'error', texte: messageErreur(e, 'La publication a echoue.') }))
      .finally(() => setAConfirmer(null));
  };

  const colonnes = [
    { cle: 'candidat', libelle: 'Candidat', rendu: (r) => `${r.candidat.prenom} ${r.candidat.nom}` },
    { cle: 'sujet', libelle: 'Sujet', rendu: (r) => r.sujet.titre },
    { cle: 'noteDossier', libelle: 'Note dossier' },
    { cle: 'noteEntretien', libelle: 'Note entretien' },
    { cle: 'decision', libelle: 'Decision', rendu: (r) => libelleDecision(r.decision) },
    { cle: 'valider', libelle: 'Valide (labo)', rendu: (r) => (r.valider ? 'Oui' : 'Non') },
    {
      cle: 'publier',
      libelle: 'Publie',
      rendu: (r) => <Chip label={r.publier ? 'Publie' : 'Non publie'} color={r.publier ? 'success' : 'default'} size="small" />,
    },
  ];

  return (
    <Paper sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2, flexWrap: 'wrap' }}>
        <Typography variant="h5" sx={{ flexGrow: 1 }}>Resultats</Typography>
        <Button variant="contained" onClick={() => setAConfirmer('principale')}>Publier liste principale</Button>
        <Button variant="outlined" onClick={() => setAConfirmer('attente')}>Publier liste d'attente</Button>
      </Box>

      <Alert type="error" message={liste.erreur} />
      <Alert type={message.type} message={message.texte} onFermer={() => setMessage({ ...message, texte: '' })} />

      <DataTable colonnes={colonnes} lignes={liste.lignes} chargement={liste.chargement} messageVide="Aucun resultat." />
      <Pagination count={liste.count} limit={liste.limit} offset={liste.offset} onChange={liste.changerPage} />

      <ConfirmDialog
        ouvert={aConfirmer !== null}
        titre={aConfirmer ? LISTES[aConfirmer].titre : ''}
        message="Les candidats concernes recevront une notification. Continuer ?"
        texteConfirmer="Publier"
        onConfirmer={confirmer}
        onAnnuler={() => setAConfirmer(null)}
      />
    </Paper>
  );
}
