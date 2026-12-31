import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import Autocomplete from '@mui/material/Autocomplete';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';

import { filtrer } from './filtrage';

/**
 * Recherche dans tout l'espace, ouverte par le bouton du header ou Ctrl + K.
 * charger(signal) renvoie [{ groupe, libelle, detail?, chemin }], déjà triés par groupe.
 */
export default function RechercheRapide({ pages, charger }) {
  const navigate = useNavigate();
  const [ouvert, setOuvert] = useState(false);
  const [contenus, setContenus] = useState([]);
  const [chargement, setChargement] = useState(false);

  useEffect(() => {
    const raccourci = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOuvert(true);
      }
    };
    window.addEventListener('keydown', raccourci);
    return () => window.removeEventListener('keydown', raccourci);
  }, []);

  useEffect(() => {
    if (!ouvert) return undefined;
    const controleur = new AbortController();
    setChargement(true);
    charger(controleur.signal).then(setContenus)
      .catch(() => { /* les pages du menu restent proposées */ })
      .finally(() => { if (!controleur.signal.aborted) setChargement(false); });
    return () => controleur.abort();
  }, [ouvert, charger]);

  const options = [...pages.map(({ libelle, chemin }) => ({ groupe: 'Pages', libelle, chemin })), ...contenus];

  return (
    <>
      <Button
        color="inherit"
        variant="outlined"
        startIcon={<SearchOutlinedIcon />}
        aria-keyshortcuts="Control+K"
        onClick={() => setOuvert(true)}
        sx={{ display: { xs: 'none', lg: 'inline-flex' }, borderColor: 'divider', color: 'text.secondary', whiteSpace: 'nowrap' }}
      >
        Rechercher (Ctrl K)
      </Button>
      <IconButton color="primary" aria-label="Rechercher" onClick={() => setOuvert(true)} sx={{ display: { lg: 'none' } }}>
        <SearchOutlinedIcon />
      </IconButton>
      <Dialog open={ouvert} onClose={() => setOuvert(false)} fullWidth maxWidth="sm" aria-label="Rechercher dans l’espace" sx={{ '& .MuiDialog-container': { alignItems: 'flex-start' } }}>
        <Autocomplete
          open
          disablePortal
          options={options}
          loading={chargement}
          loadingText="Chargement…"
          noOptionsText="Aucun résultat"
          groupBy={(option) => option.groupe}
          getOptionLabel={(option) => option.libelle}
          getOptionKey={(option) => `${option.groupe}-${option.chemin}-${option.libelle}`}
          filterOptions={(toutes, { inputValue }) => filtrer(toutes, { recherche: inputValue, texte: (o) => `${o.libelle} ${o.detail ?? ''}` }).slice(0, 40)}
          onChange={(_, option) => { if (option) { setOuvert(false); navigate(option.chemin); } }}
          onClose={(_, raison) => { if (raison === 'escape') setOuvert(false); }}
          renderOption={({ key, ...proprietes }, option) => (
            <li key={key} {...proprietes}>
              <span>
                {option.libelle}
                {option.detail && <small style={{ display: 'block', opacity: 0.75 }}>{option.detail}</small>}
              </span>
            </li>
          )}
          renderInput={(parametres) => <TextField {...parametres} autoFocus placeholder="Une page, un sujet, un candidat…" sx={{ p: 2 }} />}
          slotProps={{ popper: { sx: { position: 'static !important', transform: 'none !important', width: '100% !important' } }, paper: { elevation: 0 }, listbox: { sx: { maxHeight: '50vh' } } }}
        />
      </Dialog>
    </>
  );
}
