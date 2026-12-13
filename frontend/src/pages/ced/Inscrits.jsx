import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import DownloadIcon from '@mui/icons-material/Download';

import Alert from '../../components/Alert';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import useListePaginee from '../../hooks/useListePaginee';
import { getInscritsCed, telechargerRapportCed } from '../../api/cedApi';

export default function Inscrits() {
  const liste = useListePaginee(getInscritsCed);
  const [erreurRapport, setErreurRapport] = useState('');

  const colonnes = [
    { cle: 'candidat', libelle: 'Candidat', rendu: (i) => `${i.candidat.prenom} ${i.candidat.nom}` },
    { cle: 'cne', libelle: 'CNE', rendu: (i) => i.candidat.cne },
    { cle: 'sujet', libelle: 'Sujet', rendu: (i) => i.sujet.titre },
    { cle: 'dateDiposeDossier', libelle: 'Date de depot' },
    {
      cle: 'valider',
      libelle: 'Etat',
      rendu: (i) => <Chip label={i.valider ? 'Validee' : 'En attente'} color={i.valider ? 'success' : 'default'} size="small" />,
    },
    { cle: 'remarque', libelle: 'Remarque' },
  ];

  return (
    <Paper sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5" sx={{ flexGrow: 1 }}>Inscrits du CED</Typography>
        <Button
          variant="contained"
          startIcon={<DownloadIcon />}
          onClick={() => telechargerRapportCed().catch(() => setErreurRapport('Le telechargement du rapport a echoue.'))}
        >
          Rapport d'inscription (PDF)
        </Button>
      </Box>

      <Alert type="error" message={liste.erreur || erreurRapport} onFermer={() => setErreurRapport('')} />

      <DataTable colonnes={colonnes} lignes={liste.lignes} chargement={liste.chargement} messageVide="Aucun inscrit." />
      <Pagination count={liste.count} limit={liste.limit} offset={liste.offset} onChange={liste.changerPage} />
    </Paper>
  );
}
