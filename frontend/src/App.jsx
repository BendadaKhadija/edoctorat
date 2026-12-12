import { Navigate, Route, Routes } from 'react-router-dom';
import Typography from '@mui/material/Typography';

import authRoutes from './routes/authRoutes';
import candidatRoutes from './routes/candidatRoutes';
// Plus tard : import professeurRoutes from './routes/professeurRoutes';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/candidat/infos" replace />} />

      {authRoutes}
      {candidatRoutes}
      {/* Plus tard : {professeurRoutes} */}

      <Route
        path="*"
        element={<Typography sx={{ p: 4 }}>Page introuvable (404)</Typography>}
      />
    </Routes>
  );
}