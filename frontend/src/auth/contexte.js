import { createContext } from 'react';

/** L'objet partage par AuthProvider. Utilisez le hook useAuth() plutot que ce fichier. */
const AuthContext = createContext(null);

export default AuthContext;
