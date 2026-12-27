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
import { messageErreur } from '../../api/axios';
import useAuth from '../../auth/useAuth';

/** /candidat/login : connexion d'un candidat par email + mot de passe (JWT). */
export default function LoginCandidat() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);

  async function seConnecter(e) {
    e.preventDefault();
    setErreur('');
    setEnvoi(true);
    try {
      await login(email.trim(), motDePasse);
      // Retour a la page demandee avant la connexion, sinon l'espace candidat.
      navigate(location.state?.depuis ?? '/candidat/infos', { replace: true });
    } catch (err) {
      setErreur(err.response?.status === 401
        ? t('login.incorrect')
        : messageErreur(err, t('login.injoignable')));
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <EcranConnexion titre={t('login.candidat_titre')} texte={t('login.candidat_texte')}>
      <Box component="form" onSubmit={seConnecter}>
        {location.state?.motDePasseChange && !erreur && <Alert type="success" message={t('oublie.change')} />}
        <Alert type="error" message={erreur} onFermer={() => setErreur('')} />

        <Stack spacing={2}>
          <TextField
            label={t('login.email')}
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoFocus
          />
          <TextField
            label={t('login.mot_de_passe')}
            type="password"
            autoComplete="current-password"
            value={motDePasse}
            onChange={(e) => setMotDePasse(e.target.value)}
            required
          />
          <Button type="submit" variant="contained" size="large" disabled={envoi}>
            {envoi ? t('login.envoi') : t('login.se_connecter')}
          </Button>
        </Stack>

        <Typography variant="body2" sx={{ mt: 3 }}>
          <Link component={RouterLink} to="/candidat/recover_password">{t('oublie.lien')}</Link>
        </Typography>
        <Typography variant="body2" sx={{ mt: 1 }}>
          {t('inscription.pas_de_compte')}{' '}
          <Link component={RouterLink} to="/candidat/pre-register">{t('inscription.titre')}</Link>
        </Typography>
        <Typography variant="body2" sx={{ mt: 1 }}>
          <Link component={RouterLink} to="/connexion">{t('login.retour_profil')}</Link>
        </Typography>
      </Box>
    </EcranConnexion>
  );
}
