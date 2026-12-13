import { useTranslation } from 'react-i18next';
import TablePagination from '@mui/material/TablePagination';

export default function Pagination({ count, limit, offset, onChange }) {
  const { t } = useTranslation();
  const page = limit > 0 ? Math.floor(offset / limit) : 0;

  return (
    <TablePagination
      component="div"
      count={count}
      page={page}
      rowsPerPage={limit}
      rowsPerPageOptions={[5, 10, 25, 50]}
      onPageChange={(e, nouvellePage) => onChange(limit, nouvellePage * limit)}
      onRowsPerPageChange={(e) => onChange(parseInt(e.target.value, 10), 0)}
      labelRowsPerPage={t('commun.lignes_par_page', 'Lignes par page')}
      labelDisplayedRows={({ from, to, count: total }) =>
        `${from}–${to} ${t('commun.sur', 'sur')} ${total}`
      }
    />
  );
}