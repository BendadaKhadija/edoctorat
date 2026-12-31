import { useState } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import Alert from '../../components/Alert';
import EcranConnexion from './EcranConnexion';
import { changerMotDePasse } from '../../api/motDePasseApi';
import { messageErreur } from '../../api/axios';

const LONGUEUR = { htmlInput: { minLength: 8, maxLength: 72 } };

/** /candidat/perform-reset#token=... : le candidat arrive depuis le lien recu par email. */
export default function NouveauMotDePasse() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { hash } = useLocation();
  const jeton = new URLSearchParams(hash.slice(1)).get('token');

  const [motDePasse, setMotDePasse] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [differents, setDifferents] = useState(false);
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);

  async function changer(e) {
    e.preventDefault();
    setErreur('');
    setDifferents(motDePasse !== confirmation);
    if (motDePasse !== confirmation) return;
    setEnvoi(true);
    try {
      await changerMotDePasse(jeton, motDePasse);
      navigate('/candidat/login', { replace: true, state: { motDePasseChange: true } });
    } catch (err) {
      setErreur(messageErreur(err, t('login.injoignable')));
      setEnvoi(false);
    }
  }

  if (!jeton) {
    return (
      <EcranConnexion photo="campus" titre={t('inscription.lien_titre')} texte={t('inscription.lien_texte')}>
        <Button component={RouterLink} to="/candidat/recover_password" variant="contained">{t('inscription.redemander')}</Button>
      </EcranConnexion>
    );
  }

  return (
    <EcranConnexion photo="campus" titre={t('oublie.nouveau_titre')} texte={t('oublie.nouveau_texte')}>
      <Box component="form" onSubmit={changer}>
        <Alert type="error" message={erreur} onFermer={() => setErreur('')} />
        <Stack spacing={2}>
          <TextField label={t('inscription.champs.password')} type="password" autoComplete="new-password"
            value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)}
            helperText={t('inscription.regle')} slotProps={LONGUEUR} required autoFocus />
          <TextField label={t('inscription.champs.confirmation')} type="password" autoComplete="new-password"
            value={confirmation} onChange={(e) => setConfirmation(e.target.value)}
            error={differents} helperText={differents ? t('inscription.differents') : undefined}
            slotProps={LONGUEUR} required />
          <Button type="submit" variant="contained" size="large" disabled={envoi}>
            {envoi ? t('oublie.enregistrement') : t('oublie.enregistrer')}
          </Button>
        </Stack>
        <Typography variant="body2" sx={{ mt: 3 }}>
          <Link component={RouterLink} to="/candidat/recover_password">{t('inscription.redemander')}</Link>
        </Typography>
      </Box>
    </EcranConnexion>
  );
}
