import { Route } from 'react-router-dom';

import ArticleIcon from '@mui/icons-material/ArticleOutlined';

import DashboardLayout from '../layouts/DashboardLayout';
import Sujets from '../pages/pole/Sujets';

const menuPole = [
  { chemin: '/pole/sujets', libelle: 'Sujets', icone: <ArticleIcon /> },
  // Les autres pages du pole seront ajoutees ici
];

const poleRoutes = (
  <Route path="/pole" element={<DashboardLayout titre="Directeur de pole" menu={menuPole} />}>
    <Route index element={<Sujets />} />
    <Route path="sujets" element={<Sujets />} />
  </Route>
);

export default poleRoutes;
