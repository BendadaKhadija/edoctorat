import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';

/**
 * Fenetre qui s ouvre par dessus la page.
 * actions : les boutons du bas (optionnel)
 * largeur : 'xs' | 'sm' | 'md' | 'lg'
 */
export default function Modal({ ouvert, titre, onFermer, actions, largeur = 'sm', children }) {
  return (
    <Dialog open={ouvert} onClose={onFermer} fullWidth maxWidth={largeur}>
      <DialogTitle sx={{ pr: 6 }}>
        {titre}
        <IconButton
          onClick={onFermer}
          sx={{ position: 'absolute', right: 8, top: 8, color: 'text.secondary' }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>{children}</DialogContent>

      {actions && <DialogActions sx={{ p: 2 }}>{actions}</DialogActions>}
    </Dialog>
  );
}