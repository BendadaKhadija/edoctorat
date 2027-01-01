# Sécurité : guide pour l'équipe

Responsable : **Personne 2**. Ce guide dit comment utiliser la sécurité dans votre partie.

## Ce qui est en place

| Élément | Où | Rôle |
| --- | --- | --- |
| `POST /api/token/` | `auth/AuthController` | `{username, password}` → `{access, refresh}` (candidats seulement) |
| `POST /api/token/refresh/` | `auth/AuthController` | `{refresh}` → `{access}` |
| `GET /oauth2/authorization/google` | Spring Security | connexion Google du personnel (voir plus bas) |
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

Pour la connexion Google (facultatif : sans ces lignes, le backend démarre sans OAuth2),
demandez le client-id et le secret à Khadija en privé (jamais sur un groupe ni dans Git) :

```properties
spring.security.oauth2.client.registration.google.client-id=...
spring.security.oauth2.client.registration.google.client-secret=...
spring.security.oauth2.client.registration.google.scope=openid,email,profile
```

## Connexion du personnel avec Google (OAuth2)

1. Le bouton « Personnel » de `/connexion` ouvre `http://localhost:8443/oauth2/authorization/google`.
2. Google demande le compte, puis revient sur `/login/oauth2/code/google` (backend).
3. `OAuth2LoginHandler` cherche l'email Google dans `auth_user` :
   - connu, actif, avec un rôle du personnel → jetons JWT, retour vers React `/oauth2/callback#access=...&refresh=...` ;
   - sinon → retour vers `/connexion?erreur=...`.
4. `/oauth2/callback` garde les jetons et ouvre l'espace du rôle (`/professeur`, `/directeur-labo`, `/pole/sujets`).

Les rôles viennent de notre base, pas de Google. L'application Google est en mode « Test » :
seuls les 4 Gmail de l'équipe (ceux de `data.sql`) peuvent se connecter.

## Inscription d'un candidat

| Étape | Page React | API (publique) |
| --- | --- | --- |
| 1. Il donne son email | `/candidat/pre-register` | `POST /api/confirm-email/` `{email, nom, prenom}` → 204, un lien part par email |
| 2. Il ouvre le lien (valable 1 heure) | `/candidat/register#token=...` | `POST /api/verify-token/` `{token}` → `{nom, prenom, email}` |
| 3. Il remplit le formulaire | même page | `POST /api/register/candidat/` → 201, puis connexion automatique |

- Le jeton est un JWT de type `inscription` : il prouve que l'email est bien le sien, mais ne donne aucun accès.
- Le compte n'est créé en base qu'à l'étape 3. L'email vient du jeton, jamais du formulaire.
- Si l'email a déjà un compte, la réponse est la même et c'est l'email qui le dit : on ne peut pas deviner qui est inscrit.
- Un seul email par adresse et par minute (429 sinon).

## Mot de passe oublié (candidats)

| Étape | Page React | API (publique) |
| --- | --- | --- |
| 1. Il donne son email | `/candidat/recover_password` | `POST /api/request-password-reset/` `{email}` → 204 |
| 2. Il ouvre le lien (1 heure, une seule fois) et choisit un mot de passe | `/candidat/perform-reset#token=...` | `PATCH /api/perform-password-reset/` `{token, password}` → 204 |

- Un email part toujours, même si le compte n'existe pas : la réponse de l'API ne dit pas qui est inscrit.
- Le personnel reçoit un email qui le renvoie vers la connexion Google : il n'a pas de mot de passe.
- Le jeton contient une empreinte du mot de passe actuel. Dès qu'il change, le lien ne marche plus.
- Limite connue : une session déjà ouverte ailleurs reste valable jusqu'à la fin de son jeton (24 heures au maximum).

## Envoyer de vrais emails

Sans configuration et avec `dev-mode=true`, l'email s'affiche dans la console du backend : copier le lien dans le navigateur.
Avec `dev-mode=false`, il faut un serveur d'email (sinon 503). Avec Gmail, dans `application-local.properties` :

```properties
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=adresse@gmail.com
spring.mail.password=mot-de-passe-d-application
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.required=true
```

Le mot de passe est un « mot de passe d'application » (compte Google → Sécurité → validation en deux étapes), pas celui du compte.
Pour envoyer un email depuis le code : `EmailService.envoyer(destinataire, sujet, texte)`.

## HTTPS

Désactivé par défaut (`app.https=false`) : sans rien faire, tout continue en `http://localhost:8443`.

Pour l'activer sur son PC, une seule fois, depuis la racine du projet :

```powershell
powershell -ExecutionPolicy Bypass -File scripts\activer-https.ps1
```

Le script crée un certificat pour `localhost` avec `keytool` et remplit `application-local.properties` et `frontend/.env.local`. Le certificat et son mot de passe sont ignorés par Git. Relancer ensuite le backend et le frontend.

| Adresse | Réponse |
| --- | --- |
| `https://localhost:8443` | l'API, chiffrée |
| `http://localhost:8082` | 302 vers `https://localhost:8443` (`HttpsConfig` ouvre le port, `SecurityConfig` redirige) |
| `https://localhost:5173` | le site React |

Le certificat est auto-signé, donc le navigateur affiche un avertissement. Pour que Windows lui fasse confiance (seulement sur ce PC) :

```powershell
Import-Certificate -FilePath backend\src\main\resources\edoctorat.crt -CertStoreLocation Cert:\CurrentUser\Root
```

Pour la connexion Google, ajouter `https://localhost:8443/login/oauth2/code/google` aux « URI de redirection autorisés » du client OAuth dans Google Cloud.

Revenir à HTTP : `app.https=false` et supprimer la ligne `app.frontend-url` dans `application-local.properties`, puis supprimer les 3 lignes HTTPS de `frontend/.env.local`.

HSTS (« toujours HTTPS ») n'est actif qu'en production (`app.hsts=true`) : sur `localhost`, il bloquerait aussi les autres projets en HTTP.

## Mode dev et vraie sécurité

`application.properties` contient `app.security.dev-mode=true` :

| | `dev-mode=true` (maintenant) | `dev-mode=false` (intégration, démo) |
| --- | --- | --- |
| Appel sans jeton | autorisé, utilisateur = `app.dev-user-id` | 401 |
| `@PreAuthorize` | ignoré | vérifié, mauvais rôle → 403 |
| Appel avec jeton | l'utilisateur du jeton | l'utilisateur du jeton |

Pour tester la vraie sécurité : lancer le backend avec `--app.security.dev-mode=false`.

## Répéter la démo en vraie sécurité

On utilise une base à part, `edoctorat_demo` : vos données locales ne sont pas effacées.

1. Créer la base de démo, dans PowerShell, depuis la racine du projet (le mot de passe MySQL est demandé à chaque ligne). Relancer ces commandes remet la démo à zéro :

```powershell
& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p -e "CREATE DATABASE IF NOT EXISTS edoctorat_demo CHARACTER SET utf8mb4"
& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p edoctorat_demo -e "source database/schema.sql; source database/data.sql;"
```

2. Lancer le backend, depuis `backend` :

```powershell
$env:SPRING_DATASOURCE_URL = "jdbc:mysql://localhost:3306/edoctorat_demo"
$env:APP_SECURITY_DEV_MODE = "false"
.\mvnw.cmd spring-boot:run
```

3. Lancer le site dans un autre terminal, depuis `frontend` : `npm run dev`. Ouvrir d'abord `https://localhost:8443/api/get-calendrier/` et accepter le certificat, puis `https://localhost:5173`.
4. Commencer par le directeur de pôle : ouvrir les périodes du calendrier. Dans `data.sql`, l'inscription des doctorants ouvre seulement le 11 mars 2027.

Bon à savoir :

- L'inscription d'un candidat et le mot de passe oublié demandent un serveur d'email (voir « Envoyer de vrais emails »), sinon 503.
- Un professeur qui modifie le sujet d'un collègue reçoit 404, pas 403 : on ne dit pas que le sujet existe.
- Limite connue : un CV ou un diplôme (`/media/...`) s'ouvre sans connexion si on a son lien exact. Le nom du fichier est aléatoire (UUID).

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

Collection prête : importer `docs/edoctorat-p2-auth.postman_collection.json` dans Postman (connexion, refus 401 et 403, inscription, mot de passe oublié, HTTPS). La lancer avec `dev-mode=false` ; le mode d'emploi est dans sa description.

Avec curl :

```bash
curl -X POST http://localhost:8443/api/token/ -H "Content-Type: application/json" \
     -d '{"username":"candidat1@example.com","password":"..."}'
curl http://localhost:8443/api/get-user-info/ -H "Authorization: Bearer <access>"
```

Le personnel (mot de passe `!` dans `data.sql`) ne peut pas se connecter par mot de passe : il utilise le bouton Google.
