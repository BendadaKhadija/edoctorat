import { useMemo, useState } from 'react';

import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import Button from '@mui/material/Button';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';

import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import { filtrer, optionsDe } from './filtrage';

/**
 * Tableau avec recherche, filtres et pagination, sur des lignes déjà chargées.
 * texte(ligne) : ce que la recherche parcourt
 * filtres : [{ cle, libelle, valeur(ligne) }], les choix proposés viennent des données
 */
export default function TableauFiltrable({
  colonnes, lignes, chargement, messageVide, texte, placeholder = 'Rechercher…', filtres = [], actions,
}) {
  const [recherche, setRecherche] = useState('');
  const [choix, setChoix] = useState({});
  const [limit, setLimit] = useState(10);
  const [offset, setOffset] = useState(0);

  const resultat = useMemo(
    () => filtrer(lignes, { recherche, texte, filtres, choix }),
    [lignes, recherche, texte, filtres, choix]
  );
  const actif = Boolean(recherche) || Object.values(choix).some(Boolean);
  // Après une suppression ou un filtre, la page demandée peut ne plus exister
  const debut = offset < resultat.length ? offset : 0;

  function choisir(cle, valeur) {
    setChoix((anciens) => ({ ...anciens, [cle]: valeur }));
    setOffset(0);
  }

  return (
    <Paper variant="outlined" sx={{ p: { xs: 1.5, sm: 2 } }}>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} useFlexGap sx={{ mb: 2, flexWrap: 'wrap', alignItems: { md: 'center' } }}>
        <TextField
          size="small"
          type="search"
          value={recherche}
          placeholder={placeholder}
          onChange={(event) => { setRecherche(event.target.value); setOffset(0); }}
          slotProps={{
            htmlInput: { 'aria-label': placeholder },
            input: { startAdornment: <InputAdornment position="start"><SearchOutlinedIcon fontSize="small" /></InputAdornment> },
          }}
          sx={{ flex: { md: '1 1 240px' }, maxWidth: { md: 360 } }}
        />
        {filtres.map((filtre) => (
          <TextField
            key={filtre.cle}
            select
            size="small"
            label={filtre.libelle}
            value={choix[filtre.cle] ?? ''}
            onChange={(event) => choisir(filtre.cle, event.target.value)}
            sx={{ width: { md: 210 } }}
          >
            <MenuItem value="">Tous</MenuItem>
            {optionsDe(lignes, filtre.valeur).map((option) => (
              <MenuItem key={option} value={option} sx={{ whiteSpace: 'normal', maxWidth: 480 }}>{option}</MenuItem>
            ))}
          </TextField>
        ))}
        {actif && (
          <Button onClick={() => { setRecherche(''); setChoix({}); setOffset(0); }}>Effacer les filtres</Button>
        )}
        {actions && <Stack direction="row" spacing={1} sx={{ ml: { md: 'auto' } }}>{actions}</Stack>}
      </Stack>
      <DataTable
        colonnes={colonnes}
        lignes={resultat.slice(debut, debut + limit)}
        chargement={chargement}
        messageVide={actif ? 'Aucune ligne ne correspond à votre recherche.' : messageVide}
      />
      <Pagination
        count={resultat.length}
        limit={limit}
        offset={debut}
        disabled={chargement}
        onChange={(nouvelleLimite, nouvelOffset) => { setLimit(nouvelleLimite); setOffset(nouvelOffset); }}
      />
    </Paper>
  );
}
