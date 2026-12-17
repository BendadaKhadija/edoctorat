import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import api from '../../api/axios';
import useAuth from '../../auth/useAuth';

export default function GoogleOAuthCallback() {
  const location = useLocation();
  const navigate = useNavigate();
  const { connecterAvecJetons, changerRole, logout } = useAuth();
  const processed = useRef(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (processed.current) return;
    processed.current = true;

    const code = new URLSearchParams(location.hash.slice(1)).get('code');
    navigate('/oauth2/callback', { replace: true });

    if (!code) {
      navigate('/connexion?oauthError=invalid_callback', { replace: true });
      return;
    }

    api.post('/auth/oauth2/google/exchange/', { code })
      .then(({ data }) => connecterAvecJetons(data.access, data.refresh))
      .then((user) => {
        if (!user.groups.includes('professeur')) {
          throw new Error('Le compte associé ne possède pas le rôle Professeur.');
        }
        changerRole('professeur');
        navigate('/professeur/tableau-de-bord', { replace: true });
      })
      .catch(() => {
        logout();
        setError("Impossible de finaliser la connexion du personnel. Réessayez ou contactez le support.");
      });
  }, [changerRole, connecterAvecJetons, location.hash, logout, navigate]);

  return (
    <Box sx={{ minHeight: '100%', display: 'grid', placeItems: 'center', p: 2 }}>
      <Stack spacing={2} alignItems="center" role="status" aria-live="polite">
        {error ? <Alert severity="error">{error}</Alert> : <CircularProgress />}
        <Typography color="text.secondary">
          {error ? 'Connexion non terminée' : 'Vérification du compte universitaire…'}
        </Typography>
      </Stack>
    </Box>
  );
}
