import { useContext } from 'react';

import AuthContext from './contexte';

/**
 * Donne l'utilisateur connecte et les actions de connexion.
 *
 *   const { utilisateur, estConnecte, roles, roleActif, login, logout, changerRole } = useAuth();
 *   utilisateur = { nom, prenom, email, pathPhoto, groups: ['professeur', 'directeur_labo'], misc }
 */
export default function useAuth() {
  const valeur = useContext(AuthContext);
  if (!valeur) {
    throw new Error('useAuth() doit etre utilise a l\'interieur de <AuthProvider>');
  }
  return valeur;
}
