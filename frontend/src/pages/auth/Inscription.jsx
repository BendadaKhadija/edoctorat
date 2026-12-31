import { useEffect, useState } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';

import Alert from '../../components/Alert';
import EcranConnexion from './EcranConnexion';
import { getPays, inscrireCandidat, verifierLien } from '../../api/inscriptionApi';
import { messageErreur } from '../../api/axios';
import useAuth from '../../auth/useAuth';

const VIDE = {
  cin: '', cne: '', nomCandidatAr: '', prenomCandidatAr: '', dateDeNaissance: '', sexe: '',
  villeDeNaissance: '', villeDeNaissanceAr: '', pays: '', ville: '', adresse: '', telCandidat: '',
  password: '', confirmation: '',
};

/** /candidat/register#token=... : etapes 2 et 3, le candidat arrive depuis le lien recu par email. */
export default function Inscription() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();
  const { hash } = useLocation();
  const jeton = new URLSearchParams(hash.slice(1)).get('token');

  const [candidat, setCandidat] = useState(null);      // { nom, prenom, email } lu dans le lien
  const [pays, setPays] = useState([]);
  const [lienRefuse, setLienRefuse] = useState('');
  const [valeurs, setValeurs] = useState(VIDE);
  const [champs, setChamps] = useState({});
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    if (!jeton) return undefined;
    let actif = true;
    Promise.all([verifierLien(jeton), getPays()])
      .then(([infos, liste]) => {
        if (!actif) return;
        setCandidat(infos);
        setPays(liste);
      })
      .catch((e) => actif && setLienRefuse(messageErreur(e, t('login.injoignable'))));
    return () => { actif = false; };
  }, [jeton, t]);

  async function creer(e) {
    e.preventDefault();
    setErreur('');
    setChamps({});
    if (valeurs.password !== valeurs.confirmation) {
      setChamps({ confirmation: t('inscription.differents') });
      return;
    }
    setEnvoi(true);
    const { confirmation: _, ...formulaire } = valeurs;
    try {
      await inscrireCandidat({ ...formulaire, token: jeton });
    } catch (err) {
      setChamps(err.response?.data?.errors ?? {});
      setErreur(messageErreur(err, t('login.injoignable')));
      setEnvoi(false);
      return;
    }
    try {
      await login(candidat.email, valeurs.password);
      navigate('/candidat/infos', { replace: true });
    } catch {
      navigate('/candidat/login', { replace: true });   // compte cree, mais connexion a refaire
    }
  }

  if (!jeton || lienRefuse) {
    return (
      <EcranConnexion photo="etude" titre={t('inscription.lien_titre')} texte={lienRefuse || t('inscription.lien_texte')}>
        <Button component={RouterLink} to="/candidat/pre-register" variant="contained">{t('inscription.redemander')}</Button>
      </EcranConnexion>
    );
  }
  if (!candidat) {
    return (
      <EcranConnexion photo="etude" titre={t('inscription.formulaire_titre')} texte={t('inscription.verification')}>
        <CircularProgress size={28} />
      </EcranConnexion>
    );
  }

  const champ = (nom, { large, enfants, ...autres } = {}) => (
    <TextField label={t(`inscription.champs.${nom}`)} value={valeurs[nom]} required
      onChange={(e) => setValeurs({ ...valeurs, [nom]: e.target.value })}
      error={Boolean(champs[nom])} helperText={champs[nom]}
      sx={large ? { gridColumn: { sm: '1 / -1' } } : undefined} {...autres}>
      {enfants}
    </TextField>
  );
  const arabe = { required: false, slotProps: { htmlInput: { dir: 'rtl', lang: 'ar' } } };
  const motDePasse = { type: 'password', autoComplete: 'new-password', slotProps: { htmlInput: { minLength: 8, maxLength: 72 } } };

  return (
    <EcranConnexion photo="etude" large titre={t('inscription.formulaire_titre')}
      texte={t('inscription.formulaire_texte', { nom: `${candidat.prenom} ${candidat.nom}`, email: candidat.email })}>
      <Box component="form" onSubmit={creer}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2, mb: 3 }}>
          {champ('cin')}
          {champ('cne')}
          {champ('prenomCandidatAr', arabe)}
          {champ('nomCandidatAr', arabe)}
          {champ('dateDeNaissance', { type: 'date', slotProps: { inputLabel: { shrink: true } } })}
          {champ('sexe', {
            select: true,
            enfants: ['F', 'M'].map((s) => <MenuItem key={s} value={s}>{t(`inscription.sexe.${s}`)}</MenuItem>),
          })}
          {champ('villeDeNaissance')}
          {champ('villeDeNaissanceAr', arabe)}
          {champ('pays', { select: true, enfants: pays.map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>) })}
          {champ('ville')}
          {champ('adresse', { large: true, autoComplete: 'street-address' })}
          {champ('telCandidat', { large: true, type: 'tel', autoComplete: 'tel' })}
          {champ('password', { ...motDePasse, helperText: champs.password ?? t('inscription.regle') })}
          {champ('confirmation', motDePasse)}
        </Box>
        <Alert type="error" message={erreur} onFermer={() => setErreur('')} />
        <Button type="submit" variant="contained" size="large" fullWidth disabled={envoi}>
          {envoi ? t('inscription.creation') : t('inscription.creer')}
        </Button>
      </Box>
    </EcranConnexion>
  );
}
