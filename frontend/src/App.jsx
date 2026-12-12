import { Navigate, Route, Routes } from 'react-router-dom';
import Typography from '@mui/material/Typography';

import authRoutes from './routes/authRoutes';
import candidatRoutes from './routes/candidatRoutes';
import professeurRoutes from './routes/professeurRoutes';
import directeurLaboRoutes from './routes/directeurLaboRoutes';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/candidat/infos" replace />} />

      {authRoutes}
      {candidatRoutes}
      {professeurRoutes}
      {directeurLaboRoutes}

      <Route
        path="*"
        element={<Typography sx={{ p: 4 }}>Page introuvable (404)</Typography>}
      />
    </Routes>
  );
}