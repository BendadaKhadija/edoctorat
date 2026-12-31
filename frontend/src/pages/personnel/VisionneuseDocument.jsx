import { useEffect, useState } from 'react';

import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';

import Loader from '../../components/Loader';
import { urlMedia } from './photo';

/** Ouvre un document déposé (PDF ou image) sans quitter la page. */
export default function VisionneuseDocument({ chemin, titre, libelle = 'Voir' }) {
  const [ouvert, setOuvert] = useState(false);
  const [adresse, setAdresse] = useState('');
  const [erreur, setErreur] = useState(false);

  // Le fichier est lu puis affiché en local : le backend interdit d'intégrer ses pages dans un cadre
  useEffect(() => {
    if (!ouvert) return undefined;
    let locale = '';
    let actif = true;
    setErreur(false);
    fetch(urlMedia(chemin))
      .then((reponse) => (reponse.ok ? reponse.blob() : Promise.reject(new Error(reponse.status))))
      .then((contenu) => {
        if (!actif) return;
        locale = URL.createObjectURL(contenu);
        setAdresse(locale);
      })
      .catch(() => { if (actif) setErreur(true); });
    return () => {
      actif = false;
      if (locale) URL.revokeObjectURL(locale);
      setAdresse('');
    };
  }, [ouvert, chemin]);

  const image = /\.(png|jpe?g)$/i.test(chemin);

  return (
    <>
      <Button variant="outlined" startIcon={<VisibilityOutlinedIcon />} onClick={() => setOuvert(true)}>{libelle}</Button>
      <Dialog open={ouvert} onClose={() => setOuvert(false)} fullWidth maxWidth="md">
        <DialogTitle>{titre}</DialogTitle>
        <DialogContent sx={{ height: '72vh', p: 0 }}>
          {erreur && <Alert severity="error" sx={{ m: 2 }}>Ce document est introuvable sur le serveur.</Alert>}
          {!erreur && !adresse && <Loader />}
          {adresse && (image
            ? <img src={adresse} alt={titre} style={{ display: 'block', maxWidth: '100%', margin: 'auto' }} />
            : <iframe src={adresse} title={titre} style={{ width: '100%', height: '100%', border: 0 }} />)}
        </DialogContent>
        <DialogActions>
          {adresse && <Button component="a" href={adresse} download={chemin.split('/').pop()}>Télécharger</Button>}
          <Button onClick={() => setOuvert(false)}>Fermer</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
