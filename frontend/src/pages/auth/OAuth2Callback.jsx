import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';

import { espacesDe } from '../../auth/espaces';
import useAuth from '../../auth/useAuth';

/**
 * /oauth2/callback : retour de Google.
 * Le backend a verifie l'email et met nos jetons apres le # :
 *   /oauth2/callback#access=...&refresh=...
 */
export default function OAuth2Callback() {
  const { connecterAvecJetons, changerRole } = useAuth();
  const [sansEspace, setSansEspace] = useState(null); // compte sans espace du personnel
  const navigate = useNavigate();
  const dejaFait = useRef(false); // en mode dev, React lance useEffect deux fois

  useEffect(() => {
    if (dejaFait.current) return;
    dejaFait.current = true;

    const params = new URLSearchParams(window.location.hash.slice(1));
    const access = params.get('access');
    const refresh = params.get('refresh');
    // On efface les jetons de la barre d'adresse (historique du navigateur).
    window.history.replaceState(null, '', window.location.pathname);

    if (!access || !refresh) {
      navigate('/connexion?erreur=' + encodeURIComponent('Connexion Google incomplete'), { replace: true });
      return;
    }

    connecterAvecJetons(access, refresh)
      .then((u) => {
        const [espace] = espacesDe(u.groups);
        if (!espace) {
          setSansEspace(u);
          return;
        }
        changerRole(espace.role);
        navigate(espace.chemin, { replace: true });
      })
      .catch(() => {
        navigate('/connexion?erreur=' + encodeURIComponent('Impossible de charger votre compte'), { replace: true });
      });
  }, [connecterAvecJetons, changerRole, navigate]);

  if (sansEspace) {
    return (
      <Typography sx={{ p: 4 }}>
        Connecte(e) : {sansEspace.prenom} {sansEspace.nom} ({sansEspace.groups.join(', ')}).
        Votre espace n'est pas encore disponible.
      </Typography>
    );
  }

  return (
    <Box sx={{ minHeight: '100%', display: 'grid', placeItems: 'center', p: 4 }}>
      <Box sx={{ textAlign: 'center' }}>
        <CircularProgress />
        <Typography sx={{ mt: 2 }}>Connexion en cours...</Typography>
      </Box>
    </Box>
  );
}
