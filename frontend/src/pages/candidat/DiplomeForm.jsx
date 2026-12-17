import { useTranslation } from 'react-i18next';
import Divider from '@mui/material/Divider';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import FileUpload from '../../components/FileUpload';
import { TYPES_DIPLOME, MENTIONS } from './diplomes';

/**
 * Un seul formulaire pour les 13 types de diplome.
 * Remplace les 13 composants de l ancien projet Angular.
 */
export default function DiplomeForm({
  valeur, onChange,
  fichierDiplome, onFichierDiplome,
  fichierReleves, onFichierReleves,
}) {
  const { t } = useTranslation();
  const config = TYPES_DIPLOME.find((ty) => ty.code === valeur.type);

  // Changer de type remet l option a zero.
  function maj(champ, v) {
    onChange({ ...valeur, [champ]: v, ...(champ === 'type' ? { option: '' } : {}) });
  }

  return (
    <Stack spacing={2}>
      <TextField
        select required size="small"
        label={t('candidat.parcours.type', 'Type')}
        value={valeur.type}
        onChange={(e) => maj('type', e.target.value)}
      >
        {TYPES_DIPLOME.map((ty) => (
          <MenuItem key={ty.code} value={ty.code}>{t(ty.cle, ty.defaut)}</MenuItem>
        ))}
      </TextField>

      {/* Liste d options si le type en a une, sinon specialite libre */}
      {config?.options ? (
        <TextField
          select size="small"
          label={t('candidat.parcours.spécialité', 'Specialite')}
          value={valeur.option}
          onChange={(e) => maj('option', e.target.value)}
        >
          {config.options.map((opt) => (
            <MenuItem key={opt} value={opt}>{opt}</MenuItem>
          ))}
        </TextField>
      ) : (
        <TextField
          size="small"
          label={t('candidat.parcours.spécialité', 'Specialite')}
          value={valeur.specialite}
          onChange={(e) => maj('specialite', e.target.value)}
        />
      )}

      <TextField
        size="small" label={t('candidat.parcours.intitulé', 'Intitule')}
        value={valeur.intitule} onChange={(e) => maj('intitule', e.target.value)}
      />

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField
          type="date" fullWidth size="small"
          label={t('candidat.parcours.date', 'Date d obtention')}
          slotProps={{ inputLabel: { shrink: true } }}
          value={valeur.dateObtention} onChange={(e) => maj('dateObtention', e.target.value)}
        />
        <TextField
          select fullWidth size="small"
          label={t('candidat.parcours.mention', 'Mention')}
          value={valeur.mention} onChange={(e) => maj('mention', e.target.value)}
        >
          {MENTIONS.map((m) => <MenuItem key={m} value={m}>{m}</MenuItem>)}
        </TextField>
      </Stack>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField
          fullWidth size="small" label={t('candidat.parcours.université', 'Universite')}
          value={valeur.universite} onChange={(e) => maj('universite', e.target.value)}
        />
        <TextField
          fullWidth size="small" label={t('candidat.parcours.etablissement', 'Etablissement')}
          value={valeur.etablissement} onChange={(e) => maj('etablissement', e.target.value)}
        />
      </Stack>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField
          fullWidth size="small" label={t('candidat.parcours.ville', 'Ville')}
          value={valeur.ville} onChange={(e) => maj('ville', e.target.value)}
        />
        <TextField
          fullWidth size="small" label={t('candidat.parcours.moyenne', 'Moyenne generale')}
          value={valeur.moyenne} onChange={(e) => maj('moyenne', e.target.value)}
        />
      </Stack>

      <Divider />
      <Typography variant="subtitle2">{t('commun.documents', 'Documents')}</Typography>

      <FileUpload
        libelle={t('candidat.parcours.diplome', 'Diplome')}
        accept=".pdf" fichier={fichierDiplome} onChange={onFichierDiplome}
      />
      <FileUpload
        libelle={t('candidat.parcours.releves', 'Releves de notes')}
        accept=".pdf" fichier={fichierReleves} onChange={onFichierReleves}
      />
    </Stack>
  );
}