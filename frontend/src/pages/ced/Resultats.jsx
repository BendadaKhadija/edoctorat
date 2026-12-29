import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

import Alert from '../../components/Alert';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import useListePaginee from '../../hooks/useListePaginee';
import { getResultatsCed } from '../../api/cedApi';
import { libelleDecision } from '../pole/decisions';

export default function Resultats() {
  const liste = useListePaginee(getResultatsCed);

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
      <Typography variant="h5" sx={{ mb: 2 }}>Resultats du CED</Typography>
      <Alert type="error" message={liste.erreur} />
      <DataTable colonnes={colonnes} lignes={liste.lignes} chargement={liste.chargement} messageVide="Aucun resultat." />
      <Pagination count={liste.count} limit={liste.limit} offset={liste.offset} onChange={liste.changerPage} />
    </Paper>
  );
}
