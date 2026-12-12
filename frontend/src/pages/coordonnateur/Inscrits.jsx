import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

import Alert from '../../components/Alert';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import useListePaginee from '../../hooks/useListePaginee';
import { getInscritsCoordonnateur } from '../../api/coordonnateurApi';

export default function Inscrits() {
  const liste = useListePaginee(getInscritsCoordonnateur);

  const colonnes = [
    { cle: 'candidat', libelle: 'Candidat', rendu: (i) => `${i.candidat.prenom} ${i.candidat.nom}` },
    { cle: 'cne', libelle: 'CNE', rendu: (i) => i.candidat.cne },
    { cle: 'email', libelle: 'Email', rendu: (i) => i.candidat.email },
    { cle: 'sujet', libelle: 'Sujet', rendu: (i) => i.sujet.titre },
    { cle: 'dateDiposeDossier', libelle: 'Date de depot' },
    {
      cle: 'valider',
      libelle: 'Etat',
      rendu: (i) => <Chip label={i.valider ? 'Validee' : 'En attente'} color={i.valider ? 'success' : 'default'} size="small" />,
    },
  ];

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h5" sx={{ mb: 2 }}>Candidats inscrits dans ma formation</Typography>
      <Alert type="error" message={liste.erreur} />
      <DataTable colonnes={colonnes} lignes={liste.lignes} chargement={liste.chargement} messageVide="Aucun candidat inscrit." />
      <Pagination count={liste.count} limit={liste.limit} offset={liste.offset} onChange={liste.changerPage} />
    </Paper>
  );
}
