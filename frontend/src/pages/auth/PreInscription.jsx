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
import { demanderInscription } from '../../api/inscriptionApi';
import { messageErreur } from '../../api/axios';

/** /candidat/pre-register : etape 1, le candidat donne son email et recoit un lien. */
export default function PreInscription() {
  const { t } = useTranslation();
  const [valeurs, setValeurs] = useState({ prenom: '', nom: '', email: '' });
  const [champs, setChamps] = useState({});      // erreurs par champ, envoyees par le backend
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [envoye, setEnvoye] = useState(false);

  async function envoyer(e) {
    e.preventDefault();
    setErreur('');
    setChamps({});
    setEnvoi(true);
    try {
      await demanderInscription({ ...valeurs, email: valeurs.email.trim() });
      setEnvoye(true);
    } catch (err) {
      setChamps(err.response?.data?.errors ?? {});
      setErreur(err.response?.status === 429
        ? t('inscription.attendre')
        : messageErreur(err, t('login.injoignable')));
    } finally {
      setEnvoi(false);
    }
  }

  if (envoye) {
    return (
      <EcranConnexion photo="etude" titre={t('inscription.envoye_titre')} texte={t('inscription.envoye_texte', { email: valeurs.email.trim() })}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>{t('inscription.envoye_aide')}</Typography>
        <Button variant="outlined" onClick={() => setEnvoye(false)}>{t('inscription.corriger')}</Button>
      </EcranConnexion>
    );
  }

  const champ = (nom, autres) => (
    <TextField label={t(`inscription.champs.${nom}`)} value={valeurs[nom]} required
      onChange={(e) => setValeurs({ ...valeurs, [nom]: e.target.value })}
      error={Boolean(champs[nom])} helperText={champs[nom]} {...autres} />
  );

  return (
    <EcranConnexion photo="etude" titre={t('inscription.titre')} texte={t('inscription.texte')}>
      <Box component="form" onSubmit={envoyer}>
        <Alert type="error" message={erreur} onFermer={() => setErreur('')} />
        <Stack spacing={2}>
          {champ('prenom', { autoComplete: 'given-name', autoFocus: true })}
          {champ('nom', { autoComplete: 'family-name' })}
          {champ('email', { type: 'email', autoComplete: 'email' })}
          <Button type="submit" variant="contained" size="large" disabled={envoi}>
            {envoi ? t('inscription.envoi') : t('inscription.recevoir')}
          </Button>
        </Stack>
        <Typography variant="body2" sx={{ mt: 3 }}>
          {t('inscription.deja')}{' '}
          <Link component={RouterLink} to="/candidat/login">{t('login.se_connecter')}</Link>
        </Typography>
      </Box>
    </EcranConnexion>
  );
}
