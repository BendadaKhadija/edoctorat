import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import Alert from '../../components/Alert';
import EcranConnexion from './EcranConnexion';
import { demanderNouveauMotDePasse } from '../../api/motDePasseApi';
import { messageErreur } from '../../api/axios';

/** /candidat/recover_password : le candidat donne son email et recoit un lien. */
export default function MotDePasseOublie() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [envoye, setEnvoye] = useState(false);

  async function envoyer(e) {
    e.preventDefault();
    setErreur('');
    setEnvoi(true);
    try {
      await demanderNouveauMotDePasse(email.trim());
      setEnvoye(true);
    } catch (err) {
      setErreur(err.response?.status === 429
        ? t('inscription.attendre')
        : messageErreur(err, t('login.injoignable')));
    } finally {
      setEnvoi(false);
    }
  }

  if (envoye) {
    return (
      <EcranConnexion photo="campus" titre={t('inscription.envoye_titre')} texte={t('oublie.envoye_texte', { email: email.trim() })}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>{t('inscription.envoye_aide')}</Typography>
        <Button variant="outlined" onClick={() => setEnvoye(false)}>{t('inscription.corriger')}</Button>
      </EcranConnexion>
    );
  }

  return (
    <EcranConnexion photo="campus" titre={t('oublie.titre')} texte={t('oublie.texte')}>
      <Box component="form" onSubmit={envoyer}>
        <Alert type="error" message={erreur} onFermer={() => setErreur('')} />
        <Stack spacing={2}>
          <TextField label={t('login.email')} type="email" autoComplete="username" value={email}
            onChange={(e) => setEmail(e.target.value)} required autoFocus />
          <Button type="submit" variant="contained" size="large" disabled={envoi}>
            {envoi ? t('inscription.envoi') : t('inscription.recevoir')}
          </Button>
        </Stack>
        <Typography variant="body2" sx={{ mt: 3 }}>
          <Link component={RouterLink} to="/candidat/login">{t('oublie.retour')}</Link>
        </Typography>
      </Box>
    </EcranConnexion>
  );
}
