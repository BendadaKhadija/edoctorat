import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

import Alert from '../../components/Alert';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import useListePaginee from '../../hooks/useListePaginee';
import { getSujetsCed } from '../../api/cedApi';

export default function Sujets() {
  const liste = useListePaginee(getSujetsCed);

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
  ];

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h5" sx={{ mb: 2 }}>Sujets du CED</Typography>
      <Alert type="error" message={liste.erreur} />
      <DataTable colonnes={colonnes} lignes={liste.lignes} chargement={liste.chargement} messageVide="Aucun sujet." />
      <Pagination count={liste.count} limit={liste.limit} offset={liste.offset} onChange={liste.changerPage} />
    </Paper>
  );
}
