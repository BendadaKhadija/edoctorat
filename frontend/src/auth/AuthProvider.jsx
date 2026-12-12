import { useCallback, useEffect, useMemo, useState } from 'react';

import api, { jetons } from '../api/axios';
import AuthContext from './contexte';

const CLE_UTILISATEUR = 'edoc_utilisateur';
const CLE_ROLE_ACTIF = 'edoc_role_actif';

function lireUtilisateur() {
  try {
    return JSON.parse(localStorage.getItem(CLE_UTILISATEUR));
  } catch {
    return null;
  }
}

/**
 * Garde l'utilisateur connecte pour toute l'application (a mettre dans main.jsx).
 *
 * roleActif : un directeur de labo est aussi professeur. Il choisit l'espace
 * dans lequel il travaille avec changerRole('professeur') ou changerRole('directeur_labo').
 */
export default function AuthProvider({ children }) {
  const [utilisateur, setUtilisateur] = useState(() => (jetons.access() ? lireUtilisateur() : null));
  const [roleActif, setRoleActif] = useState(() => localStorage.getItem(CLE_ROLE_ACTIF));

  const choisirRole = useCallback((role) => {
    localStorage.setItem(CLE_ROLE_ACTIF, role);
    setRoleActif(role);
  }, []);

  /** Lit /api/get-user-info/ (nom, prenom, groupes...) et le garde en memoire. */
  const chargerUtilisateur = useCallback(async () => {
    const { data } = await api.get('/get-user-info/');
    localStorage.setItem(CLE_UTILISATEUR, JSON.stringify(data));
    setUtilisateur(data);
    // On garde le role actif s'il est toujours valable, sinon on prend le premier groupe.
    const ancien = localStorage.getItem(CLE_ROLE_ACTIF);
    choisirRole(data.groups.includes(ancien) ? ancien : data.groups[0]);
    return data;
  }, [choisirRole]);

  /** Apres un login (ou plus tard le retour de Google) : on garde les jetons puis on charge l'utilisateur. */
  const connecterAvecJetons = useCallback(async (access, refresh) => {
    jetons.enregistrer(access, refresh);
    return chargerUtilisateur();
  }, [chargerUtilisateur]);

  /** Connexion d'un candidat : POST /api/token/ {username, password}. */
  const login = useCallback(async (email, motDePasse) => {
    jetons.effacer();
    const { data } = await api.post('/token/', { username: email, password: motDePasse });
    return connecterAvecJetons(data.access, data.refresh);
  }, [connecterAvecJetons]);

  const logout = useCallback(() => {
    jetons.effacer();
    localStorage.removeItem(CLE_UTILISATEUR);
    localStorage.removeItem(CLE_ROLE_ACTIF);
    setUtilisateur(null);
    setRoleActif(null);
  }, []);

  const changerRole = useCallback((role) => {
    if (utilisateur?.groups.includes(role)) choisirRole(role);
  }, [utilisateur, choisirRole]);

  // axios.js envoie cet evenement quand le refresh est refuse (session terminee).
  useEffect(() => {
    window.addEventListener('edoc:deconnexion', logout);
    return () => window.removeEventListener('edoc:deconnexion', logout);
  }, [logout]);

  const valeur = useMemo(() => ({
    utilisateur,
    estConnecte: Boolean(utilisateur),
    roles: utilisateur?.groups ?? [],
    roleActif,
    login,
    logout,
    changerRole,
    connecterAvecJetons,
    rechargerUtilisateur: chargerUtilisateur,
  }), [utilisateur, roleActif, login, logout, changerRole, connecterAvecJetons, chargerUtilisateur]);

  return <AuthContext.Provider value={valeur}>{children}</AuthContext.Provider>;
}
