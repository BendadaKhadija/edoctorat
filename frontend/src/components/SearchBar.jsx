import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import SearchIcon from '@mui/icons-material/Search';

/** Barre de recherche. onChange recoit directement le texte tape. */
export default function SearchBar({ valeur, onChange, placeholder = 'Rechercher...' }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, maxWidth: 380 }}>
      <SearchIcon color="action" />
      <TextField
        value={valeur}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        size="small"
        fullWidth
      />
    </Box>
  );
}