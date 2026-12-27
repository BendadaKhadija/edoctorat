import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import Alert from '../../components/Alert';
import FileUpload from '../../components/FileUpload';
import { getMesInfos, modifierMesInfos } from '../../api/candidatApi';
import { messageErreur } from '../../api/axios';

/** Les champs du formulaire, dans l ordre d affichage. */
const CHAMPS = [
  { nom: 'nom', cle: 'candidat.info_perso.Nom', defaut: 'Nom' },
  { nom: 'prenom', cle: 'candidat.info_perso.Prenom', defaut: 'Prenom' },
  { nom: 'nomCandidatAr', cle: 'candidat.info_perso.Nom_ar', defaut: 'Nom en arabe' },
  { nom: 'prenomCandidatAr', cle: 'candidat.info_perso.Prenom_ar', defaut: 'Prenom en arabe' },
  { nom: 'cin', cle: 'candidat.info_perso.CIN', defaut: 'CIN' },
  { nom: 'cne', cle: 'candidat.info_perso.CNE', defaut: 'CNE' },
  { nom: 'dateDeNaissance', cle: 'candidat.info_perso.date_naissance', defaut: 'Date de naissance', type: 'date' },
  { nom: 'sexe', cle: 'candidat.info_perso.sexe', defaut: 'Sexe', type: 'sexe' },
  { nom: 'villeDeNaissance', cle: 'candidat.info_perso.ville_naissance', defaut: 'Ville de naissance' },
  { nom: 'villeDeNaissanceAr', cle: 'candidat.info_perso.ville_naissance_ar', defaut: 'Ville de naissance en arabe' },
  { nom: 'ville', cle: 'candidat.info_perso.ville', defaut: 'Ville de residence' },
  { nom: 'pays', cle: 'candidat.info_perso.Pays', defaut: 'Pays' },
  { nom: 'telCandidat', cle: 'candidat.info_perso.telephone', defaut: 'Telephone' },
  { nom: 'academie', cle: 'candidat.info_perso.academie', defaut: 'Academie' },
  { nom: 'situation_familiale', cle: 'candidat.info_perso.situation_familiale', defaut: 'Situation familiale' },
  { nom: 'typeDeHandiCape', cle: 'candidat.info_perso.type_handicap', defaut: 'Type de handicap' },
  { nom: 'adresse', cle: 'candidat.info_perso.adresse_residence', defaut: 'Adresse', large: true },
  { nom: 'adresseAr', cle: 'candidat.info_perso.adresse_ar', defaut: 'Adresse en arabe', large: true },
];

export default function Infos() {
  const { t } = useTranslation();
  const [valeurs, setValeurs] = useState(null);
  const [cv, setCv] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [succes, setSucces] = useState('');
  const [erreur, setErreur] = useState('');
  const [enregistrement, setEnregistrement] = useState(false);

  // Au premier affichage : on va chercher le dossier du candidat connecte.
  useEffect(() => {
    getMesInfos()
      .then(setValeurs)
      .catch((e) => setErreur(messageErreur(e)));
  }, []);

  function changer(nom, valeur) {
    setValeurs((precedent) => ({ ...precedent, [nom]: valeur }));
  }

  function enregistrer() {
    setEnregistrement(true);
    setErreur('');
    modifierMesInfos(valeurs, photo, cv)
      .then((dossier) => {
        setValeurs(dossier);
        setPhoto(null);
        setCv(null);
        setSucces(t('commun.enregistre', 'Vos informations ont ete enregistrees.'));
      })
      .catch((e) => setErreur(messageErreur(e)))
      .finally(() => setEnregistrement(false));
  }

  if (!valeurs) {
    return (
      <Paper sx={{ p: 3 }}>
        <Alert type="error" message={erreur} onFermer={() => setErreur('')} />
        {!erreur && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <CircularProgress size={22} />
            <Typography>{t('commun.chargement', 'Chargement...')}</Typography>
          </Box>
        )}
      </Paper>
    );
  }

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        {t('candidat.informations_personnels', 'Mes informations personnelles')}
      </Typography>

      <Alert type="success" message={succes} onFermer={() => setSucces('')} />
      <Alert type="error" message={erreur} onFermer={() => setErreur('')} />

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
          gap: 2,
          mb: 3,
        }}
      >
        {CHAMPS.map((champ) => (
          <TextField
            key={champ.nom}
            label={t(champ.cle, champ.defaut)}
            size="small"
            value={valeurs[champ.nom] ?? ''}
            onChange={(e) => changer(champ.nom, e.target.value)}
            select={champ.type === 'sexe'}
            type={champ.type === 'date' ? 'date' : 'text'}
            multiline={champ.large}
            rows={champ.large ? 2 : undefined}
            slotProps={champ.type === 'date' ? { inputLabel: { shrink: true } } : undefined}
            sx={champ.large ? { gridColumn: { sm: '1 / -1' } } : undefined}
          >
            {champ.type === 'sexe' && [
              <MenuItem key="M" value="M">{t('candidat.info_perso.masculine', 'Masculin')}</MenuItem>,
              <MenuItem key="F" value="F">{t('candidat.info_perso.feminine', 'Feminin')}</MenuItem>,
            ]}
          </TextField>
        ))}
      </Box>

      <FormControlLabel
        sx={{ mb: 2 }}
        control={
          <Checkbox
            checked={Boolean(valeurs.fonctionnaire)}
            onChange={(e) => changer('fonctionnaire', e.target.checked)}
          />
        }
        label={t('candidat.info_perso.fonctionnaire', 'Fonctionnaire')}
      />

      <Divider sx={{ my: 3 }} />

      <Typography variant="subtitle1" gutterBottom>
        {t('commun.documents', 'Documents')}
      </Typography>

      <Box sx={{ mb: 3 }}>
        <FileUpload
          libelle={t('commun.televerser_cv', 'Televerser mon CV')}
          accept=".pdf" fichier={cv} onChange={setCv}
        />
      </Box>

      <Box sx={{ mb: 3 }}>
        <FileUpload
          libelle={t('candidat.info_perso.importer_photo_profil', 'Televerser ma photo')}
          accept=".jpg,.jpeg,.png" fichier={photo} tailleMaxMo={2} onChange={setPhoto}
        />
      </Box>

      <Button variant="contained" onClick={enregistrer} disabled={enregistrement}>
        {t('candidat.info_perso.confirmer', 'Enregistrer')}
      </Button>
    </Paper>
  );
}