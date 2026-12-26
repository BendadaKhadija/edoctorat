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

  // Changer de type remet la specialite a zero.
  function maj(champ, v) {
    onChange({ ...valeur, [champ]: v, ...(champ === 'type' ? { specialite: '' } : {}) });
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
          value={valeur.specialite}
          onChange={(e) => maj('specialite', e.target.value)}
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
        required size="small" label={t('candidat.parcours.intitulé', 'Intitule')}
        value={valeur.intitule} onChange={(e) => maj('intitule', e.target.value)}
      />

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField
          required type="date" fullWidth size="small"
          label={t('candidat.parcours.date', 'Date d obtention')}
          slotProps={{ inputLabel: { shrink: true } }}
          value={valeur.dateCommission} onChange={(e) => maj('dateCommission', e.target.value)}
        />
        <TextField
          required select fullWidth size="small"
          label={t('candidat.parcours.mention', 'Mention')}
          value={valeur.mention} onChange={(e) => maj('mention', e.target.value)}
        >
          {MENTIONS.map((m) => <MenuItem key={m} value={m}>{m}</MenuItem>)}
        </TextField>
      </Stack>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField
          required fullWidth size="small" label={t('candidat.parcours.etablissement', 'Etablissement')}
          value={valeur.etablissement} onChange={(e) => maj('etablissement', e.target.value)}
        />
        <TextField
          required fullWidth size="small" label={t('candidat.parcours.province', 'Province')}
          value={valeur.province} onChange={(e) => maj('province', e.target.value)}
        />
      </Stack>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField
          required fullWidth size="small" label={t('candidat.parcours.ville', 'Ville')}
          value={valeur.ville} onChange={(e) => maj('ville', e.target.value)}
        />
        <TextField
          required fullWidth size="small" label={t('candidat.parcours.pays', 'Pays')}
          value={valeur.pays} onChange={(e) => maj('pays', e.target.value)}
        />
        <TextField
          required fullWidth size="small" type="number"
          label={t('candidat.parcours.moyenne', 'Moyenne generale')}
          slotProps={{ htmlInput: { min: 0, max: 20, step: 0.01 } }}
          value={valeur.moyenGenerale} onChange={(e) => maj('moyenGenerale', e.target.value)}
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