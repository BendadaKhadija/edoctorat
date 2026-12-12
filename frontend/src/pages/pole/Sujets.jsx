import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

import Alert from '../../components/Alert';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import { getSujets, publierSujets } from '../../api/poleApi';

export default function Sujets() {
  // 1. L'etat de la page (ce qui peut changer)
  const [sujets, setSujets] = useState([]);
  const [count, setCount] = useState(0);
  const [limit, setLimit] = useState(10);
  const [offset, setOffset] = useState(0);
  const [chargement, setChargement] = useState(true);
  const [message, setMessage] = useState({ type: 'success', texte: '' });

  // 2. Charger les sujets depuis le backend
  const charger = () => {
    setChargement(true);
    getSujets(limit, offset)
      .then((data) => {
        setSujets(data.results);
        setCount(data.count);
      })
      .catch(() => setMessage({ type: 'error', texte: 'Impossible de charger les sujets.' }))
      .finally(() => setChargement(false));
  };

  // 3. Recharger a l'ouverture de la page et quand la pagination change
  useEffect(charger, [limit, offset]);

  // 4. Publier un sujet (ids = [id]) ou tous (ids = [])
  const publier = (ids) => {
    publierSujets(ids)
      .then((data) => {
        setMessage({ type: 'success', texte: data.message });
        charger();
      })
      .catch(() => setMessage({ type: 'error', texte: 'La publication a echoue.' }));
  };

  // 5. Les colonnes du tableau
  const colonnes = [
    { cle: 'titre', libelle: 'Sujet' },
    {
      cle: 'professeur',
      libelle: 'Directeur de these',
      rendu: (s) => `${s.professeur.prenom} ${s.professeur.nom}`,
    },
    { cle: 'formation', libelle: 'Formation', rendu: (s) => s.formationDoctorale.titre },
    { cle: 'laboratoire', libelle: 'Laboratoire' },
    {
      cle: 'publier',
      libelle: 'Etat',
      rendu: (s) =>
        s.publier ? (
          <Chip label="Publie" color="success" size="small" />
        ) : (
          <Chip label="Non publie" size="small" />
        ),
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

  // 6. Ce qui s'affiche
  return (
    <Paper sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5" sx={{ flexGrow: 1 }}>
          Sujets de these
        </Typography>
        <Button variant="outlined" onClick={() => publier([])}>
          Publier tous les sujets
        </Button>
      </Box>

      <Alert
        type={message.type}
        message={message.texte}
        onFermer={() => setMessage({ ...message, texte: '' })}
      />

      <DataTable colonnes={colonnes} lignes={sujets} chargement={chargement} messageVide="Aucun sujet." />

      <Pagination
        count={count}
        limit={limit}
        offset={offset}
        onChange={(l, o) => {
          setLimit(l);
          setOffset(o);
        }}
      />
    </Paper>
  );
}
