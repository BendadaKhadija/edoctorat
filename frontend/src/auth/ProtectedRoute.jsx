import { Navigate, Outlet, useLocation } from 'react-router-dom';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

import useAuth from './useAuth';

// 'ROLE_PROFESSEUR' et 'professeur' veulent dire la meme chose.
const normaliser = (role) => role.replace(/^ROLE_/i, '').toLowerCase();

/**
 * Remplace les guards Angular : protege un espace selon le role.
 *
 *   <Route element={<ProtectedRoute roles={['professeur']} />}>
 *     ...les routes du professeur...
 *   </Route>
 *
 * Pas connecte  -> redirection vers /connexion (puis retour a la page demandee).
 * Mauvais role  -> message "Acces refuse".
 * Sans roles    -> il suffit d'etre connecte.
 */
export default function ProtectedRoute({ roles = [], children }) {
  const { estConnecte, roles: mesRoles } = useAuth();
  const location = useLocation();

  if (!estConnecte) {
    return <Navigate to="/connexion" replace state={{ depuis: location.pathname }} />;
  }

  const attendus = roles.map(normaliser);
  const autorise = attendus.length === 0 || mesRoles.some((r) => attendus.includes(normaliser(r)));
  if (!autorise) {
    return (
      <Paper sx={{ p: 4, m: 4 }}>
        <Typography variant="h5" gutterBottom>Acces refuse (403)</Typography>
        <Typography color="text.secondary">Votre compte n'a pas le role necessaire pour cette page.</Typography>
      </Paper>
    );
  }

  return children ?? <Outlet />;
}
