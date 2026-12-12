import { useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import DeleteIcon from '@mui/icons-material/Delete';

/**
 * Choix d un fichier (CV, photo, diplome...).
 * fichier      : le File choisi (ou null)
 * nomExistant  : nom du fichier deja envoye au serveur, s il y en a un
 * onChange(fichierOuNull)
 */
export default function FileUpload({
  libelle = 'Choisir un fichier',
  accept = '.pdf',
  fichier = null,
  nomExistant = '',
  tailleMaxMo = 5,
  onChange,
}) {
  const champ = useRef(null);
  const [erreur, setErreur] = useState('');

  function choisirFichier(evenement) {
    const nouveau = evenement.target.files[0];
    if (!nouveau) return;

    if (nouveau.size > tailleMaxMo * 1024 * 1024) {
      setErreur(`Fichier trop lourd : ${tailleMaxMo} Mo maximum.`);
      return;
    }

    setErreur('');
    onChange(nouveau);
  }

  function retirer() {
    setErreur('');
    if (champ.current) champ.current.value = '';
    onChange(null);
  }

  const nomAffiche = fichier ? fichier.name : nomExistant;

  return (
    <Box>
      <input ref={champ} type="file" accept={accept} hidden onChange={choisirFichier} />

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
        <Button
          variant="outlined"
          startIcon={<UploadFileIcon />}
          onClick={() => champ.current.click()}
        >
          {libelle}
        </Button>

        {nomAffiche && (
          <>
            <Typography variant="body2" sx={{ wordBreak: 'break-all' }}>
              {nomAffiche}
              {fichier && ` (${Math.round(fichier.size / 1024)} Ko)`}
            </Typography>
            <IconButton size="small" color="error" onClick={retirer}>
              <DeleteIcon fontSize="small" />
            </IconButton>
          </>
        )}
      </Box>

      <Typography variant="caption" color={erreur ? 'error' : 'text.secondary'}>
        {erreur || `${accept} · ${tailleMaxMo} Mo maximum`}
      </Typography>
    </Box>
  );
}