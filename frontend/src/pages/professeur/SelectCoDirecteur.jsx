import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';

const nomComplet = (professeur) => [professeur.prenom, professeur.nom].filter(Boolean).join(' ')
  || `Professeur ${professeur.id}`;

/**
 * Choix facultatif du co-directeur (espaces professeur et labo).
 * `actuel` reste proposé même s'il est absent de la liste (professeur d'un autre laboratoire).
 */
export default function SelectCoDirecteur({ professeurs, actuel, value, onChange }) {
  const options = actuel && !professeurs.some((professeur) => professeur.id === actuel.id)
    ? [actuel, ...professeurs]
    : professeurs;

  return (
    <TextField
      select
      label="Co-directeur (facultatif)"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      <MenuItem value="">Aucun</MenuItem>
      {options.map((professeur) => (
        <MenuItem key={professeur.id} value={professeur.id}>{nomComplet(professeur)}</MenuItem>
      ))}
    </TextField>
  );
}
