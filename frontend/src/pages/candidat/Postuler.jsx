import { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

import Alert from '../../components/Alert';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import SearchBar from '../../components/SearchBar';

// Donnees inventees, en attendant GET /api/get-published-subjects/
const SUJETS_FICTIFS = [
  { id: 1, titre: 'Apprentissage profond pour l imagerie medicale', professeur: 'A. Bakouch', formation: 'Informatique et Applications' },
  { id: 2, titre: 'Traitement automatique de l arabe dialectal',    professeur: 'A. Bakouch', formation: 'Informatique et Applications' },
  { id: 3, titre: 'Securite des applications web',                  professeur: 'M. Ibriz',   formation: 'Informatique et Applications' },
  { id: 5, titre: 'Big Data et agriculture de precision',           professeur: 'C. Douma',   formation: 'Informatique et Applications' },
  { id: 6, titre: 'Materiaux perovskites pour le photovoltaique',   professeur: 'A. Bakouch', formation: 'Physique et Materiaux' },
  { id: 8, titre: 'Nanocomposites pour le stockage d energie',      professeur: 'C. Douma',   formation: 'Physique et Materiaux' },
];

export default function Postuler() {
  const [recherche, setRecherche] = useState('');
  const [limit, setLimit] = useState(5);
  const [offset, setOffset] = useState(0);
  const [message, setMessage] = useState('');

  // Filtrage local pour l instant ; plus tard ce sera le backend qui filtrera.
  const resultats = useMemo(
    () => SUJETS_FICTIFS.filter((s) => s.titre.toLowerCase().includes(recherche.toLowerCase())),
    [recherche]
  );

  const pageCourante = resultats.slice(offset, offset + limit);

  const colonnes = [
    { cle: 'titre', libelle: 'Sujet' },
    { cle: 'professeur', libelle: 'Directeur de these' },
    { cle: 'formation', libelle: 'Formation doctorale' },
    {
      cle: 'actions',
      libelle: '',
      rendu: (ligne) => (
        <Button
          size="small"
          variant="contained"
          onClick={() => setMessage(`Candidature enregistree : ${ligne.titre}`)}
        >
          Postuler
        </Button>
      ),
    },
  ];

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        Postuler a un sujet
      </Typography>

      <Alert type="success" message={message} onFermer={() => setMessage('')} />

      <Box sx={{ mb: 2 }}>
        <SearchBar
          valeur={recherche}
          onChange={(valeur) => {
            setRecherche(valeur);
            setOffset(0);
          }}
          placeholder="Rechercher un sujet..."
        />
      </Box>

      <DataTable
        colonnes={colonnes}
        lignes={pageCourante}
        messageVide="Aucun sujet ne correspond a votre recherche."
      />

      <Pagination
        count={resultats.length}
        limit={limit}
        offset={offset}
        onChange={(nouveauLimit, nouvelOffset) => {
          setLimit(nouveauLimit);
          setOffset(nouvelOffset);
        }}
      />
    </Paper>
  );
}