import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

import Alert from '../../components/Alert';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import useListePaginee from '../../hooks/useListePaginee';
import { getCandidatsCed } from '../../api/cedApi';
import { libelleDecision } from '../pole/decisions';

export default function Candidats() {
  const liste = useListePaginee(getCandidatsCed);

  const colonnes = [
    { cle: 'candidat', libelle: 'Candidat', rendu: (c) => `${c.candidat.prenom} ${c.candidat.nom}` },
    { cle: 'cne', libelle: 'CNE', rendu: (c) => c.candidat.cne },
    { cle: 'sujet', libelle: 'Sujet', rendu: (c) => c.sujet.titre },
    { cle: 'professeur', libelle: 'Directeur de these' },
    {
      cle: 'resultat',
      libelle: 'Decision',
      rendu: (c) =>
        c.resultat?.decision ? <Chip label={libelleDecision(c.resultat.decision)} size="small" /> : <Chip label="En attente" size="small" variant="outlined" />,
    },
  ];

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h5" sx={{ mb: 2 }}>Candidatures du CED</Typography>
      <Alert type="error" message={liste.erreur} />
      <DataTable colonnes={colonnes} lignes={liste.lignes} chargement={liste.chargement} messageVide="Aucune candidature." />
      <Pagination count={liste.count} limit={liste.limit} offset={liste.offset} onChange={liste.changerPage} />
    </Paper>
  );
}
