import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';

import Loader from './Loader';

/**
 * Tableau generique.
 * colonnes : [{ cle, libelle, rendu? }]
 *            rendu(ligne) permet d'afficher autre chose que du texte (un bouton...)
 * lignes   : les donnees
 */
export default function DataTable({
  colonnes,
  lignes = [],
  chargement = false,
  messageVide = 'Aucun resultat.',
}) {
  if (chargement) return <Loader />;

  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small">
        <TableHead>
          <TableRow sx={{ bgcolor: 'primary.main' }}>
            {colonnes.map((colonne) => (
              <TableCell key={colonne.cle} sx={{ color: 'white', fontWeight: 600 }}>
                {colonne.libelle}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>

        <TableBody>
          {lignes.length === 0 && (
            <TableRow>
              <TableCell colSpan={colonnes.length}>
                <Typography color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
                  {messageVide}
                </Typography>
              </TableCell>
            </TableRow>
          )}

          {lignes.map((ligne, index) => (
            <TableRow key={ligne.id ?? index} hover>
              {colonnes.map((colonne) => (
                <TableCell key={colonne.cle}>
                  {colonne.rendu ? colonne.rendu(ligne) : ligne[colonne.cle]}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}