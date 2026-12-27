import { useTranslation } from 'react-i18next';
import TablePagination from '@mui/material/TablePagination';

/**
 * Pagination en limit/offset, comme le contrat d'API de l'equipe.
 * count  : nombre total de resultats (le "count" renvoye par le backend)
 * onChange(nouveauLimit, nouveauOffset)
 */
export default function Pagination({ count, limit, offset, onChange, disabled = false }) {
  const { t } = useTranslation();
  const page = limit > 0 ? Math.floor(offset / limit) : 0;

  return (
    <TablePagination
      component="div"
      disabled={disabled}
      count={count}
      page={page}
      rowsPerPage={limit}
      rowsPerPageOptions={[5, 10, 25, 50]}
      onPageChange={(e, nouvellePage) => onChange(limit, nouvellePage * limit)}
      onRowsPerPageChange={(e) => onChange(parseInt(e.target.value, 10), 0)}
      labelRowsPerPage={t('commun.lignes_par_page', 'Lignes par page')}
      labelDisplayedRows={({ from, to, count: total }) =>
        `\u2066${from}–${to}\u2069 ${t('commun.sur', 'sur')} ${total}`
      }
    />
  );
}