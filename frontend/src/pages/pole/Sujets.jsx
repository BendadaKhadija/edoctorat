import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

import Alert from '../../components/Alert';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import useListePaginee from '../../hooks/useListePaginee';
import { getSujets, messageErreur, publierSujets } from '../../api/poleApi';

export default function Sujets() {
  // 1. La liste paginee (chargee depuis GET /api/get-all-sujets/)
  const liste = useListePaginee(getSujets);
  // 2. Le message affiche apres une action
  const [message, setMessage] = useState({ type: 'success', texte: '' });

  // 3. Publier un sujet (ids = [id]) ou tous les sujets non publies (ids = [])
  const publier = (ids) => {
    publierSujets(ids)
      .then((data) => {
        setMessage({ type: 'success', texte: data.message });
        liste.recharger();
      })
      .catch((e) => setMessage({ type: 'error', texte: messageErreur(e, 'La publication a echoue.') }));
  };

  // 4. Les colonnes du tableau
  const colonnes = [
    { cle: 'titre', libelle: 'Sujet' },
    { cle: 'professeur', libelle: 'Directeur de these', rendu: (s) => `${s.professeur.prenom} ${s.professeur.nom}` },
    { cle: 'formation', libelle: 'Formation', rendu: (s) => s.formationDoctorale.titre },
    { cle: 'laboratoire', libelle: 'Laboratoire' },
    {
      cle: 'publier',
      libelle: 'Etat',
      rendu: (s) => <Chip label={s.publier ? 'Publie' : 'Non publie'} color={s.publier ? 'success' : 'default'} size="small" />,
    },
    {
      cle: 'actions',
      libelle: '',
      rendu: (s) =>
        !s.publier && (
          <Button size="small" variant="contained" onClick={() => publier([s.id])}>
            Publier
          </Button>
        ),
    },
  ];

  // 5. Ce qui s'affiche
  return (
    <Paper sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5" sx={{ flexGrow: 1 }}>Sujets de these</Typography>
        <Button variant="outlined" onClick={() => publier([])}>Publier tous les sujets</Button>
      </Box>

      <Alert type="error" message={liste.erreur} />
      <Alert type={message.type} message={message.texte} onFermer={() => setMessage({ ...message, texte: '' })} />

      <DataTable colonnes={colonnes} lignes={liste.lignes} chargement={liste.chargement} messageVide="Aucun sujet." />
      <Pagination count={liste.count} limit={liste.limit} offset={liste.offset} onChange={liste.changerPage} />
    </Paper>
  );
}
