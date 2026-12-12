# Sécurité : guide pour l'équipe

Responsable : **Personne 2**. Ce guide dit comment utiliser la sécurité dans votre partie.

## Ce qui est en place

| Élément | Où | Rôle |
| --- | --- | --- |
| `POST /api/token/` | `auth/AuthController` | `{username, password}` → `{access, refresh}` (candidats seulement) |
| `POST /api/token/refresh/` | `auth/AuthController` | `{refresh}` → `{access}` |
| `GET /api/get-user-info/` | `auth/AuthController` | `{nom, prenom, email, pathPhoto, groups, misc}` |
| `JwtAuthenticationFilter` | `security/` | lit `Authorization: Bearer ...` et place l'utilisateur dans le SecurityContext |
| `CurrentUserService` | `security/` | `getCurrentUser()`, `getCurrentCandidat()`, `getCurrentProfesseur()` |
| `src/api/axios.js` | frontend | ajoute le jeton, rafraîchit sur 401, `messageErreur(e)` |
| `useAuth()`, `<ProtectedRoute>` | `frontend/src/auth/` | utilisateur connecté, rôles, `login`, `logout`, `changerRole` |

Jeton d'accès : 30 minutes. Jeton de rafraîchissement : 24 heures.
Rôles : groupe `directeur_labo` → `ROLE_DIRECTEUR_LABO` (donc `hasRole('DIRECTEUR_LABO')`).

## Configuration locale (à faire une fois)

Dans `backend/src/main/resources/application-local.properties` (ignoré par Git) :

```properties
app.jwt.secret=une-longue-phrase-secrete-d-au-moins-32-caracteres
```

Sans cette ligne le backend démarre quand même, mais les jetons ne survivent pas à un redémarrage.

## Mode dev et vraie sécurité

`application.properties` contient `app.security.dev-mode=true` :

| | `dev-mode=true` (maintenant) | `dev-mode=false` (intégration, démo) |
| --- | --- | --- |
| Appel sans jeton | autorisé, utilisateur = `app.dev-user-id` | 401 |
| `@PreAuthorize` | ignoré | vérifié, mauvais rôle → 403 |
| Appel avec jeton | l'utilisateur du jeton | l'utilisateur du jeton |

Pour tester la vraie sécurité : lancer le backend avec `--app.security.dev-mode=false`.

## Backend : dans vos contrôleurs

```java
@RestController
@RequestMapping("/api")
@PreAuthorize("hasRole('PROFESSEUR')")          // le rôle du tableau « Contrat d'API »
public class SujetController {
    private final CurrentUserService currentUserService;

    @GetMapping("/sujets/")
    public PageResponse<SujetDto> mesSujets(...) {
        Long profId = currentUserService.getCurrentProfesseur().getId();   // le Principal
        ...
    }
}
```

## Frontend : dans vos fichiers `src/api/xxxApi.js`

```js
import api from './axios';            // au lieu de axios.create({ baseURL: '/api' })

export const getSujets = (limit, offset) =>
  api.get('/get-all-sujets/', { params: { limit, offset } }).then((r) => r.data);
```

L'adresse du backend vient de `VITE_API_URL` (voir `frontend/.env.example`), par défaut `http://localhost:8443`.

Dans un composant :

```jsx
import useAuth from '../auth/useAuth';

const { utilisateur, roles, roleActif, changerRole, logout } = useAuth();
// utilisateur.nom, utilisateur.prenom, utilisateur.groups = ['professeur', 'directeur_labo']
```

Protéger un espace (dans `App.jsx`, au moment de l'intégration) :

```jsx
<Route element={<ProtectedRoute roles={['professeur']} />}>{professeurRoutes}</Route>
```

## Tester avec curl ou Postman

```bash
curl -X POST http://localhost:8443/api/token/ -H "Content-Type: application/json" \
     -d '{"username":"candidat1@example.com","password":"..."}'
curl http://localhost:8443/api/get-user-info/ -H "Authorization: Bearer <access>"
```

Le personnel (mot de passe `!` dans `data.sql`) ne peut pas se connecter par mot de passe : ce sera OAuth2 (Google), prochaine étape.
