import { useTranslation } from 'react-i18next';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';

const LANGUES = [
  { code: 'fr', libelle: 'Francais' },
  { code: 'ar', libelle: 'العربية' },
];

/** surFondSombre : true quand il est pose sur la barre bleue. */
export default function LanguageSwitcher({ surFondSombre = false }) {
  const { i18n } = useTranslation();
  const courante = i18n.language.startsWith('ar') ? 'ar' : 'fr';

  return (
    <TextField
      select
      size="small"
      variant="standard"
      value={courante}
      onChange={(e) => i18n.changeLanguage(e.target.value)}
      sx={{
        minWidth: 100,
        '& .MuiInput-input': { color: surFondSombre ? 'white' : 'inherit' },
        '& .MuiSvgIcon-root': { color: surFondSombre ? 'white' : 'inherit' },
        '& .MuiInput-underline:before': {
          borderBottomColor: surFondSombre ? 'rgba(255,255,255,0.5)' : undefined,
        },
      }}
    >
      {LANGUES.map((langue) => (
        <MenuItem key={langue.code} value={langue.code}>
          {langue.libelle}
        </MenuItem>
      ))}
    </TextField>
  );
}