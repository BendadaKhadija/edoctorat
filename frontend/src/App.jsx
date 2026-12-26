import { Navigate, Route, Routes } from 'react-router-dom';

import PageNotFound from './components/PageNotFound';

import publicRoutes from './routes/publicRoutes';               // Khadija (P2)
import authRoutes from './routes/authRoutes';                   // Khadija (P2)
import candidatRoutes from './routes/candidatRoutes';           // moi (P3)
import poleRoutes from './routes/poleRoutes';                   // Chaymae (P1)
import cedRoutes from './routes/cedRoutes';                     // Chaymae (P1)
import coordonnateurRoutes from './routes/coordonnateurRoutes'; // Chaymae (P1)
import professeurRoutes from './routes/professeurRoutes';       // Hasnae (P4)
import scolariteRoutes from './routes/scolariteRoutes';         // Khadija (P2)
import directeurLaboRoutes from './routes/directeurLaboRoutes'; // Hasnae (P4)

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/home" replace />} />

      {publicRoutes}
      {authRoutes}
      {candidatRoutes}
      {poleRoutes}
      {cedRoutes}
      {coordonnateurRoutes}
      {professeurRoutes}
      {directeurLaboRoutes}
      {scolariteRoutes}

      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
}