import { useEffect, useRef, useState } from 'react';

import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlineOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import PhotoCameraOutlinedIcon from '@mui/icons-material/PhotoCameraOutlined';
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { messageErreur } from '../../api/axios';
import { getProfil, modifierProfil } from '../../api/profilApi';
import useAuth from '../../auth/useAuth';
import Loader from '../../components/Loader';
import { urlMedia } from './photo';

const GRADES = [
  ['PA', 'Professeur assistant (PA)'],
  ['PH', 'Professeur habilité (PH)'],
  ['PES', "Professeur de l'enseignement supérieur (PES)"],
];
const MODIFIABLES = ['nom', 'prenom', 'telephone', 'grade', 'specialite'];
const TAILLE_MAX_MO = 5;

const libelleGrade = (grade) => GRADES.find(([code]) => code === grade)?.[1] ?? grade;

/**
 * Profil unique de l'utilisateur, affiché dans l'espace professeur et dans l'espace laboratoire.
 * Page : gabarit de l'espace (PageProfesseur ou PageLabo).
 */
export default function MonProfil({ Page }) {
  const { rechargerUtilisateur } = useAuth();
  const champPhoto = useRef(null);
  const [profil, setProfil] = useState(null);
  const [formulaire, setFormulaire] = useState(null); // null = consultation
  const [photo, setPhoto] = useState(null); // { fichier, apercu }
  const [supprimerPhoto, setSupprimerPhoto] = useState(false);
  const [enregistrement, setEnregistrement] = useState(false);
  const [erreur, setErreur] = useState('');
  const [succes, setSucces] = useState('');

  useEffect(() => {
    const controleur = new AbortController();
    getProfil(controleur.signal).then(setProfil).catch((cause) => {
      if (cause?.code !== 'ERR_CANCELED') setErreur(messageErreur(cause, 'Impossible de charger votre profil.'));
    });
    return () => controleur.abort();
  }, []);

  // Libère l'image d'aperçu quand elle change ou quand on quitte la page
  useEffect(() => () => {
    if (photo) URL.revokeObjectURL(photo.apercu);
  }, [photo]);

  function modifier() {
    setFormulaire(Object.fromEntries(MODIFIABLES.map((cle) => [cle, profil[cle] ?? ''])));
    setErreur('');
    setSucces('');
  }

  function annuler() {
    setFormulaire(null);
    setPhoto(null);
    setSupprimerPhoto(false);
    setErreur('');
  }

  function choisirPhoto(event) {
    const fichier = event.target.files[0];
    event.target.value = ''; // permet de rechoisir le même fichier
    if (!fichier) return;
    if (!['image/jpeg', 'image/png'].includes(fichier.type)) {
      setErreur('La photo doit être une image JPG ou PNG.');
      return;
    }
    if (fichier.size > TAILLE_MAX_MO * 1024 * 1024) {
      setErreur(`La photo ne doit pas dépasser ${TAILLE_MAX_MO} Mo.`);
      return;
    }
    setErreur('');
    setSupprimerPhoto(false);
    setPhoto({ fichier, apercu: URL.createObjectURL(fichier) });
  }

  function retirerPhoto() {
    setPhoto(null);
    setSupprimerPhoto(true);
  }

  async function enregistrer(event) {
    event.preventDefault();
    if (!formulaire.nom.trim() || !formulaire.prenom.trim()) {
      setErreur('Le nom et le prénom sont obligatoires.');
      return;
    }
    setEnregistrement(true);
    setErreur('');
    try {
      setProfil(await modifierProfil(formulaire, photo?.fichier, supprimerPhoto));
      annuler();
      setSucces('Votre profil est enregistré.');
      // Met à jour le nom et la photo du header, dans tous les espaces
      await rechargerUtilisateur().catch(() => {});
    } catch (cause) {
      setErreur(messageErreur(cause, 'Impossible d’enregistrer votre profil.'));
    } finally {
      setEnregistrement(false);
    }
  }

  const edition = Boolean(formulaire);
  const imageActuelle = photo?.apercu ?? (supprimerPhoto ? undefined : urlMedia(profil?.pathPhoto));
  const champ = (cle, libelle, options = {}) => (
    <TextField
      label={libelle}
      value={formulaire[cle]}
      onChange={(event) => setFormulaire((ancien) => ({ ...ancien, [cle]: event.target.value }))}
      fullWidth
      {...options}
    />
  );
  const information = (libelle, valeur, aide) => (
    <Box>
      <Typography variant="body2" color="text.secondary">{libelle}</Typography>
      <Typography sx={{ mt: 0.25, fontWeight: 600, overflowWrap: 'anywhere' }}>{valeur || 'Non renseigné'}</Typography>
      {aide && edition && <Typography variant="caption" color="text.secondary">{aide}</Typography>}
    </Box>
  );
  const nomComplet = [profil?.prenom, profil?.nom].filter(Boolean).join(' ');

  return (
    <Page
      icone={<PersonOutlineOutlinedIcon />}
      titre="Mon profil"
      description="Un seul profil pour tous vos espaces : chaque modification y apparaît automatiquement."
      actions={profil && !edition && (
        <Button variant="contained" startIcon={<EditOutlinedIcon />} onClick={modifier}>Modifier le profil</Button>
      )}
    >
      {erreur && <Alert severity="error">{erreur}</Alert>}
      {succes && <Alert severity="success" onClose={() => setSucces('')}>{succes}</Alert>}
      {!profil && !erreur && <Loader />}
      {profil && (
        <Paper component="form" variant="outlined" onSubmit={enregistrer} sx={{ p: { xs: 2, md: 4 } }}>
          <Grid container spacing={4}>
            <Grid size={{ xs: 12, md: 4, lg: 3 }}>
              <Stack spacing={2} sx={{ alignItems: 'center', textAlign: 'center' }}>
                <Avatar
                  src={imageActuelle}
                  alt={imageActuelle ? `Photo de ${nomComplet}` : ''}
                  sx={{ width: 148, height: 148, fontSize: 52, bgcolor: 'primary.main', border: '4px solid', borderColor: 'divider' }}
                >
                  {nomComplet.charAt(0)}
                </Avatar>
                {!edition && (
                  <Box>
                    <Typography variant="h6">{nomComplet}</Typography>
                    <Typography variant="body2" color="text.secondary">{libelleGrade(profil.grade)}</Typography>
                  </Box>
                )}
                {edition && (
                  <Stack spacing={1} sx={{ alignItems: 'center' }}>
                    <input
                      ref={champPhoto}
                      type="file"
                      accept="image/jpeg,image/png"
                      hidden
                      aria-label="Fichier de la photo"
                      onChange={choisirPhoto}
                    />
                    <Button variant="outlined" startIcon={<PhotoCameraOutlinedIcon />} onClick={() => champPhoto.current.click()}>
                      {imageActuelle ? 'Remplacer la photo' : 'Ajouter une photo'}
                    </Button>
                    {imageActuelle && (
                      <Button color="error" startIcon={<DeleteOutlineIcon />} onClick={retirerPhoto}>Supprimer la photo</Button>
                    )}
                    <Typography variant="caption" color="text.secondary">
                      {photo || supprimerPhoto
                        ? 'Aperçu : cliquez sur « Enregistrer » pour confirmer.'
                        : `JPG ou PNG, ${TAILLE_MAX_MO} Mo maximum`}
                    </Typography>
                  </Stack>
                )}
              </Stack>
            </Grid>
            <Grid size={{ xs: 12, md: 8, lg: 9 }}>
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, sm: 6 }}>{edition ? champ('nom', 'Nom', { required: true }) : information('Nom', profil.nom)}</Grid>
                <Grid size={{ xs: 12, sm: 6 }}>{edition ? champ('prenom', 'Prénom', { required: true }) : information('Prénom', profil.prenom)}</Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  {edition ? champ('grade', 'Grade', {
                    select: true,
                    children: [
                      <MenuItem key="" value="">Non renseigné</MenuItem>,
                      ...GRADES.map(([code, libelle]) => <MenuItem key={code} value={code}>{libelle}</MenuItem>),
                      // Un grade ancien hors liste reste proposé
                      formulaire.grade && !GRADES.some(([code]) => code === formulaire.grade)
                        && <MenuItem key={formulaire.grade} value={formulaire.grade}>{formulaire.grade}</MenuItem>,
                    ],
                  }) : information('Grade', libelleGrade(profil.grade))}
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>{edition ? champ('specialite', 'Spécialité', { slotProps: { htmlInput: { maxLength: 150 } } }) : information('Spécialité', profil.specialite)}</Grid>
                <Grid size={{ xs: 12, sm: 6 }}>{edition ? champ('telephone', 'Téléphone', { type: 'tel', slotProps: { htmlInput: { maxLength: 30 } } }) : information('Téléphone', profil.telephone)}</Grid>
                <Grid size={{ xs: 12, sm: 6 }}>{information('Email académique', profil.email, 'Identifiant de connexion, non modifiable')}</Grid>
                <Grid size={{ xs: 12, sm: 6 }}>{information('Laboratoire', profil.laboratoire, 'Géré par l’administration')}</Grid>
                <Grid size={{ xs: 12, sm: 6 }}>{information('Établissement', profil.etablissement, 'Géré par l’administration')}</Grid>
              </Grid>
              {edition && (
                <Stack direction="row" spacing={1.5} sx={{ mt: 4, justifyContent: 'flex-end' }}>
                  <Button onClick={annuler} disabled={enregistrement}>Annuler</Button>
                  <Button type="submit" variant="contained" disabled={enregistrement}>
                    {enregistrement ? 'Enregistrement…' : 'Enregistrer'}
                  </Button>
                </Stack>
              )}
            </Grid>
          </Grid>
        </Paper>
      )}
    </Page>
  );
}
