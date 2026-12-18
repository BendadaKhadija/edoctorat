import { useTranslation } from 'react-i18next';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

/** Petite fenetre de confirmation avant une action irreversible. */
export default function ConfirmDialog({
  ouvert,
  titre,
  message,
  texteConfirmer,
  texteAnnuler,
  danger = false,
  onConfirmer,
  onAnnuler,
}) {
  const { t } = useTranslation();
  return (
    <Dialog open={ouvert} onClose={onAnnuler} maxWidth="xs" fullWidth>
      <DialogTitle>{titre ?? t('commun.confirmer', 'Confirmer')}</DialogTitle>

      <DialogContent>
        <DialogContentText>{message}</DialogContentText>
      </DialogContent>

      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onAnnuler}>{texteAnnuler ?? t('commun.annuler', 'Annuler')}</Button>
        <Button
          onClick={onConfirmer}
          variant="contained"
          color={danger ? 'error' : 'primary'}
          autoFocus
        >
          {texteConfirmer ?? t('commun.confirmer', 'Confirmer')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}