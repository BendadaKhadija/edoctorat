import { useState } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import Alert from '../../components/Alert';
import logo from '../../assets/images/usmba-logo.png';
import { messageErreur } from '../../api/axios';
import useAuth from '../../auth/useAuth';

/** /candidat/login : connexion d'un candidat par email + mot de passe (JWT). */
export default function LoginCandidat() {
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
        ? 'Email ou mot de passe incorrect.'
        : messageErreur(err, 'Serveur injoignable, reessayez plus tard.'));
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <Box sx={{ minHeight: '100%', display: 'grid', placeItems: 'center', bgcolor: 'background.default', p: 2 }}>
      <Paper component="form" onSubmit={seConnecter} sx={{ p: 4, width: '100%', maxWidth: 420 }}>
        <Box component="img" src={logo} alt="USMBA" sx={{ height: 64, display: 'block', mx: 'auto', mb: 2 }} />
        <Typography variant="h5" align="center" gutterBottom>Espace candidat</Typography>
        <Typography color="text.secondary" align="center" sx={{ mb: 3 }}>
          Connectez-vous avec l'email de votre compte.
        </Typography>

        <Alert type="error" message={erreur} onFermer={() => setErreur('')} />

        <Stack spacing={2}>
          <TextField
            label="Email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoFocus
          />
          <TextField
            label="Mot de passe"
            type="password"
            autoComplete="current-password"
            value={motDePasse}
            onChange={(e) => setMotDePasse(e.target.value)}
            required
          />
          <Button type="submit" variant="contained" size="large" disabled={envoi}>
            {envoi ? 'Connexion...' : 'Se connecter'}
          </Button>
        </Stack>

        <Typography variant="body2" align="center" sx={{ mt: 3 }}>
          <Link component={RouterLink} to="/connexion">Retour au choix du profil</Link>
        </Typography>
      </Paper>
    </Box>
  );
}
