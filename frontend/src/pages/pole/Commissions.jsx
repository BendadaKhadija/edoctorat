import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

import Alert from '../../components/Alert';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import useListePaginee from '../../hooks/useListePaginee';
import { getCommissions } from '../../api/poleApi';

export default function Commissions() {
  const liste = useListePaginee(getCommissions);

  const colonnes = [
    { cle: 'dateCommission', libelle: 'Date' },
    { cle: 'heure', libelle: 'Heure', rendu: (c) => c.heure?.slice(0, 5) },
    { cle: 'lieu', libelle: 'Lieu' },
    { cle: 'labo', libelle: 'Laboratoire', rendu: (c) => c.labo.titre },
    {
      cle: 'professeurs',
      libelle: 'Membres',
      rendu: (c) => c.professeurs.map((p) => `${p.prenom} ${p.nom}`).join(', '),
    },
  ];

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h5" sx={{ mb: 2 }}>Commissions</Typography>
      <Alert type="error" message={liste.erreur} />
      <DataTable colonnes={colonnes} lignes={liste.lignes} chargement={liste.chargement} messageVide="Aucune commission." />
      <Pagination count={liste.count} limit={liste.limit} offset={liste.offset} onChange={liste.changerPage} />
    </Paper>
  );
}
