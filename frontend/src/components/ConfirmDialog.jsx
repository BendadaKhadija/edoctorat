import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

/** Petite fenetre de confirmation avant une action irreversible. */
export default function ConfirmDialog({
  ouvert,
  titre = 'Confirmer',
  message,
  texteConfirmer = 'Confirmer',
  danger = false,
  onConfirmer,
  onAnnuler,
}) {
  return (
    <Dialog open={ouvert} onClose={onAnnuler} maxWidth="xs" fullWidth>
      <DialogTitle>{titre}</DialogTitle>

      <DialogContent>
        <DialogContentText>{message}</DialogContentText>
      </DialogContent>

      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onAnnuler}>Annuler</Button>
        <Button
          onClick={onConfirmer}
          variant="contained"
          color={danger ? 'error' : 'primary'}
          autoFocus
        >
          {texteConfirmer}
        </Button>
      </DialogActions>
    </Dialog>
  );
}