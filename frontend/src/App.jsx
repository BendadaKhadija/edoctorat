import { Navigate, Route, Routes } from 'react-router-dom';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import PageNotFound from './components/PageNotFound';
import PublicLayout from './layouts/PublicLayout';
import authRoutes from './routes/authRoutes';        // Khadija (P2)
import candidatRoutes from './routes/candidatRoutes'; // moi (P3)
import poleRoutes from './routes/poleRoutes';         // Chaymae (P1)
// Plus tard : import professeurRoutes from './routes/professeurRoutes'; // Hasnae (P4)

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
      {/* Plus tard : {professeurRoutes} */}

      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
}