import { Navigate, Route, Routes } from 'react-router-dom';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import PageNotFound from './components/PageNotFound';
import PublicLayout from './layouts/PublicLayout';

import authRoutes from './routes/authRoutes';                   // Khadija (P2)
import candidatRoutes from './routes/candidatRoutes';           // moi (P3)
import poleRoutes from './routes/poleRoutes';                   // Chaymae (P1)
import cedRoutes from './routes/cedRoutes';                     // Chaymae (P1)
import coordonnateurRoutes from './routes/coordonnateurRoutes'; // Chaymae (P1)
import professeurRoutes from './routes/professeurRoutes';       // Hasnae (P4)
import directeurLaboRoutes from './routes/directeurLaboRoutes'; // Hasnae (P4)

/** Contenu provisoire : Khadija (P2) mettra ses vraies pages dans src/pages/public/. */
function AccueilProvisoire() {
  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      <Typography variant="h4" gutterBottom>eDoctorat — USMBA</Typography>
      <Typography color="text.secondary">
        Les pages publiques seront ajoutees par Personne 2.
      </Typography>
    </Container>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/candidat/infos" replace />} />

      <Route path="/home" element={<PublicLayout />}>
        <Route index element={<AccueilProvisoire />} />
      </Route>

      {authRoutes}
      {candidatRoutes}
      {poleRoutes}
      {cedRoutes}
      {coordonnateurRoutes}
      {professeurRoutes}
      {directeurLaboRoutes}

      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
}