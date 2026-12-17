# Validation isolée Personne 4

## Résultats de cette validation

L'instance MySQL jetable a utilisé un `datadir` distinct dans le dossier de
session, `127.0.0.1:3307` et la base `edoctorat_qa`. Le serveur Oracle MySQL
installé et vérifié est en version 8.0.46. Aucune connexion au port 3306 n'a
été faite pendant ces vérifications.

Sur cette base neuve, `schema.sql` a été exécuté uniquement lors de
l'initialisation initiale. La migration `migration_commission_workflow.sql` a
été appliquée puis rejouée avec succès; `migration_professor_google_oauth.sql`
a ensuite créé les tables `auth_google_identity` et
`auth_google_login_code`. Les tables OAuth sont InnoDB, avec unicité de
`google_subject`, de `auth_user_id` et du hash de code, ainsi que les clés
étrangères vers `auth_user`. Le schéma des sélections, évaluations et
notifications a aussi été inspecté. Aucune donnée métier personnelle ou fixture
n'a été insérée.

`EdoctoratApplicationTests` a passé avec `SPRING_PROFILES_ACTIVE=qa`,
`APP_SECURITY_DEV_MODE=false`, MySQL 8.0.46 sur 3307 et Hibernate
`ddl-auto=validate` : 1 test réussi, 0 échec. Cela confirme le démarrage du
contexte et la compatibilité des mappings JPA avec ce schéma QA, pas les
parcours métier persistants ni les permissions sur des comptes réels.

## Profils Spring

- `qa` utilise uniquement `127.0.0.1:3307/edoctorat_qa`, `ddl-auto=validate`,
  désactive `app.security.dev-mode` et exige `QA_DB_USERNAME`,
  `QA_DB_PASSWORD` et `APP_JWT_SECRET`.
- `prod` exige `PROD_DB_URL`, `PROD_DB_USERNAME`, `PROD_DB_PASSWORD`,
  `APP_JWT_SECRET` et `APP_FRONTEND_URLS`; il désactive le mode développement
  et utilise `ddl-auto=validate`.
- Activez explicitement un seul profil. La configuration `local` commune
  conserve le port 3306 et le mode développement; ne l'utilisez pas pour les
  tests QA.
- L'utilisateur `qa_app` utilisé par le test de démarrage a des droits limités
  à `edoctorat_qa`. Son mot de passe temporaire a été généré à l'exécution,
  n'a pas été enregistré dans le dépôt ni conservé dans ce rapport.

Ne relancez jamais `database/schema.sql` sur une base conservée : il contient
des `DROP TABLE`. Pour un nouvel environnement déjà initialisé, appliquer les
migrations correspondantes seulement après avoir confirmé le nom de base et
l'autorisation d'utilisation.

## OAuth personnel Google

L'intégration est préparée mais aucun login Google réel n'a été exécuté.
Spring Security active le client OIDC uniquement quand ces variables sont
présentes et que `app.security.dev-mode=false` :

- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `GOOGLE_REDIRECT_URI`, qui doit correspondre exactement à l'URI autorisée
  dans la console Google et au callback Spring
  `/login/oauth2/code/google` (par exemple avec l'hôte et le protocole QA
  enregistrés par l'institution).

Le parcours préparé est :

1. Le frontend vérifie `GET /api/auth/oauth2/google/status/`; le bouton du
   personnel reste désactivé si OAuth n'est pas configuré ou si l'API est
   indisponible.
2. Le navigateur commence par `/oauth2/authorization/google`. Spring Security
   valide le retour OIDC et l'identité signée; le `sub` Google est associé à un
   compte existant via `auth_google_identity`, sans création automatique et
   sans attribution fondée sur le domaine email.
3. Le compte doit être actif et avoir le groupe Professeur en base. Les rôles
   supplémentaires sont relus des groupes existants. Un code aléatoire
   éphémère, à usage unique et stocké sous forme de hash, est transmis dans le
   fragment d'URL; le frontend le retire de l'historique et appelle
   `POST /api/auth/oauth2/google/exchange/`. Les JWT applicatifs ne sont jamais
   placés dans une URL.
4. Le frontend utilise `connecterAvecJetons`, charge le profil, active le rôle
   Professeur et redirige vers son tableau de bord. Le logout existant efface
   les jetons locaux; le système JWT actuel ne fournit pas de révocation serveur
   des refresh tokens.

La migration ne crée aucune liaison Google. Il faut encore que l'établissement
fournisse les trois valeurs officielles, confirme l'URI de retour et autorise
la procédure de liaison d'un `sub` Google à un `auth_user` Professeur existant.
Un administrateur autorisé devra provisionner la liaison après vérification
institutionnelle. Ne jamais associer par simple correspondance d'email ou de
domaine.

## Tests et commandes exécutés

- Backend : `.\mvnw.cmd -Dtest=GoogleOAuthServiceTest test` — réussi,
  3 tests, 0 échec. Couvre le lien autorisé, la conservation de rôles multiples
  et le refus d'un compte/rôle non autorisé ou d'un code déjà consommé.
- Backend QA : `.\mvnw.cmd -Dtest=EdoctoratApplicationTests test` sous le
  profil `qa` et avec les secrets QA uniquement dans l'environnement du
  processus — réussi, 1 test, 0 échec; base effectivement journalisée :
  `edoctorat_qa` sur MySQL 8.0.46, 3307.
- Tests P4 antérieurs à l'intégration OAuth :
  `.\mvnw.cmd -Dtest=CommissionWorkflowSecurityTest,CommissionWorkflowServiceTest,ProfesseurServiceTest,P4HttpStatusTest,CommissionPvPdfTest test`
  — 26 tests réussis. Ils couvrent les services, contrôleurs/PDF et contrôles
  de sécurité avec doubles de test; ils ne constituent pas une validation
  d'accès sur des comptes réels.
- Frontend : `npm test` — 18 tests réussis dans 8 fichiers.
- Frontend : `npm run build` — réussi; Vite signale un chunk JavaScript de
  776 kB (seuil d'avertissement 500 kB).
- Frontend : `npm run lint` — code retour 0, 11 avertissements
  `react(set-state-in-effect)`, sans erreur.
- `npm ls playwright @playwright/test --depth=0` — Playwright absent du projet;
  aucun test navigateur Playwright n'a donc été exécuté.
- `git diff --check` — réussi sur l'état final.

## Vérifications restant bloquées

- **Compte Professeur et parcours Google réels** : aucun compte QA fourni ni
  liaison institutionnelle provisionnée; aucune authentification, sélection,
  évaluation, notification ou permission inter-comptes n'a été testée sur des
  données réelles/QA autorisées.
- **Navigateur authentifié et responsive** : les tests frontend sont des tests
  unitaires/jsdom. Un contrôle navigateur antérieur non authentifié a confirmé
  la redirection vers `/connexion`, mais ne valide pas les écrans métier,
  interactions backend, téléchargements PDF ou résolutions authentifiées.
- **Contrôle réel de permissions sur API** : les tests unitaires de sécurité
  existent, mais aucun jeu de comptes QA membre/non-membre ni dossier/PV
  autorisé n'a été fourni pour éprouver 401/403/404/409 et l'isolation réelle.

Pour terminer ces validations, l'établissement doit fournir les paramètres
OAuth officiels et confirmer le provisionnement du lien Google, puis un compte
Professeur QA, les comptes de rôles négatifs nécessaires et des données
synthétiques autorisées. Après cela, démarrer frontend/backend exclusivement
avec `qa`, `APP_SECURITY_DEV_MODE=false` et la base jetable 3307, exécuter les
parcours Playwright desktop/tablette/mobile et vérifier les réponses API,
persistance, permissions et PDF. Ne pas utiliser le mode développement pour
faire passer les contrôles.
