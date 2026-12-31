# eDoctorat

Plateforme de candidature au doctorat : les candidats postulent à des sujets de thèse, les professeurs et les directeurs (labo, CED, pôle) gèrent les sujets, les commissions et les résultats, la scolarité valide les inscriptions.

Projet refait entièrement par une équipe de 4 personnes :

| Couche | Technologie |
| --- | --- |
| Frontend | React + Vite, React Router, Axios, react-i18next (français / arabe) |
| Backend | Spring Boot (Java 21), Spring Data JPA, Validation, Mail |
| Sécurité | Spring Security : candidats par mot de passe + JWT, personnel par OAuth2 (Google ou Azure), rôles avec `@PreAuthorize`, HTTPS |
| Base de données | MySQL 8, base `edoctorat` (schéma : `docs/schema-bdd.pdf`) |

## Répartition

Le plan complet (tâches cochables, contrat d'API, planning, scénario de test) est dans [`docs/plan-repartition-taches.pdf`](docs/plan-repartition-taches.pdf).

| Personne | Responsabilité |
| --- | --- |
| Personne 1 | Base de données, socle Spring Boot, Directeur de pôle, Directeur CED, commissions du labo |
| Personne 2 | Sécurité (backend + frontend), Scolarité, pages publiques |
| Personne 3 | Socle React et design, Espace candidat |
| Personne 4 | Espace professeur, Directeur de laboratoire |

## Structure

```
backend/    API Spring Boot          (https://localhost:8443)
frontend/   Application React         (https://localhost:5173)
database/   schema.sql + data.sql     (MySQL 3306, base edoctorat)
docs/       plan, schéma de la base, collection Postman
```

Chaque personne ne modifie que ses dossiers (voir le tableau « Qui touche à quoi » dans le plan). Pour un fichier partagé, on demande à son propriétaire.

## Installation

### Prérequis

| Outil | Version |
| --- | --- |
| Java (JDK) | 21 ou plus |
| Node.js | 20 ou plus (avec npm) |
| MySQL | 8 (par exemple avec Laragon) |
| Git | toute version récente |

Maven n'est pas nécessaire : le projet contient `mvnw` (Maven Wrapper).

### 1. Récupérer le projet

```bash
git clone https://github.com/BendadaKhadija/edoctorat.git
cd edoctorat
git checkout develop
```

### 2. Créer la base de données

Dans MySQL (HeidiSQL, Workbench ou ligne de commande) :

```sql
CREATE DATABASE edoctorat CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Puis exécuter, dans cet ordre, sur la base `edoctorat` :

1. `database/schema.sql` : crée les 22 tables (il supprime d'abord les anciennes).
2. `database/data.sql` : remplit la base avec les données de démonstration.
3. `database/data_demo.sql` : ajoute un laboratoire SIA déjà en activité (commissions à chaque étape), pour essayer tous les espaces. Copier aussi le contenu de `database/demo-uploads/` dans `backend/uploads/` (CV fictifs).
4. `database/data_historique.sql` : ajoute les promotions 2024 et 2025, et l'activité des autres laboratoires (personnes fictives).

En ligne de commande :

```bash
mysql -u root -p edoctorat < database/schema.sql
mysql -u root -p --default-character-set=utf8mb4 edoctorat < database/data.sql
mysql -u root -p --default-character-set=utf8mb4 edoctorat < database/data_demo.sql
mysql -u root -p --default-character-set=utf8mb4 edoctorat < database/data_historique.sql
```

À refaire après chaque `git pull` qui modifie un fichier de `database/` : le backend vérifie au démarrage que les tables correspondent aux entités (`ddl-auto=validate`) et refuse de démarrer sinon (`Schema validation: missing column ...`).

### 3. Configurer le backend

Créer `backend/src/main/resources/application-local.properties` (ce fichier est ignoré par Git, ne jamais le pousser) :

```properties
spring.datasource.password=VOTRE_MOT_DE_PASSE_MYSQL
app.jwt.secret=une-longue-phrase-secrete-d-au-moins-32-caracteres
app.dev-user-id=1

# Connexion Google du personnel (facultatif) : demander les valeurs en privé à la Personne 2
spring.security.oauth2.client.registration.google.client-id=...
spring.security.oauth2.client.registration.google.client-secret=...
spring.security.oauth2.client.registration.google.scope=openid,email,profile
```

Si MySQL n'a pas de mot de passe, laisser `spring.datasource.password=` vide.
Sans les lignes Google, le backend démarre mais le bouton « Personnel de l'université » répond 404.

### 4. Lancer le backend

```bash
cd backend
./mvnw spring-boot:run          # Windows : .\mvnw.cmd spring-boot:run
```

Le backend est prêt quand la console affiche `Started EdoctoratApplication`. Il écoute sur `http://localhost:8443/api/` (`https://` si HTTPS est activé, voir plus bas).

### 5. Lancer le frontend

Dans un second terminal :

```bash
cd frontend
npm install                     # la première fois, et quand package.json change
npm run dev
```

Ouvrir `http://localhost:5173`.

### 6. Activer HTTPS (facultatif pour développer, à faire pour la démo)

```powershell
powershell -ExecutionPolicy Bypass -File scripts\activer-https.ps1
```

Relancer le backend et le frontend, puis ouvrir `https://localhost:5173`. Détails : `docs/securite.md`.

## Comptes de démonstration

| Compte | Connexion | Espaces |
| --- | --- | --- |
| `candidat1@example.com` … `candidat60@example.com` | « Je suis candidat », mot de passe = l'email | Candidat |
| `doumachaymae1@gmail.com` | Google | Directeur de pôle, Directeur de CED, Coordonnateur, Professeur |
| `bennissmeryeme@gmail.com` | Google | Professeur, Coordonnateur |
| `hasnae.elalaoui@usmba.ac.ma` | Google (compte académique) | Professeur |
| `hasnaeelalaoui4@gmail.com` | Google | Directeur de laboratoire, Professeur (pour changer de rôle) |
| `khadijabendada447@gmail.com` | Google | Scolarité (espace en cours) |

Après une connexion Google, l'application ouvre le premier espace du compte ; pour un autre espace, taper son adresse (`/professeur`, `/ced/sujets`, `/coordonnateur/inscrits`, `/directeur-labo`).

Les établissements, les 3 CED, les 20 formations doctorales et les laboratoires portent les noms officiels de l'USMBA. Les professeurs (hors comptes de l'équipe) et les candidats sont fictifs.

## Tester l'API

1. Importer `docs/edoctorat-p1.postman_collection.json` dans Postman.
2. Backend lancé avec `app.security.dev-mode=true` (aucun jeton nécessaire, l'utilisateur est `app.dev-user-id`).
3. Clic droit sur la collection → **Run**. Le dossier « Commissions du laboratoire » demande `app.dev-user-id=4`.

Les requêtes de publication et de création modifient la base : relancer `schema.sql` puis `data.sql` pour revenir à l'état de départ.

## Problèmes fréquents

| Message | Solution |
| --- | --- |
| « Serveur injoignable » dans la page | Le backend n'est pas lancé, ou s'est arrêté sur une erreur : regarder sa console |
| `Schema validation: missing column/table` | Relancer `schema.sql` puis `data.sql` |
| `Communications link failure` | MySQL n'est pas démarré |
| `Access denied for user 'root'` | Mauvais `spring.datasource.password` |
| `Port 8443 already in use` | Un autre backend tourne déjà : l'arrêter (Ctrl + C) |
| `Found another Vite dev process` | Un autre `npm run dev` tourne déjà : l'arrêter |
| 404 sur `/oauth2/authorization/google` | Lignes Google absentes de `application-local.properties` |
| « Accès refusé (403) » | Le compte n'a pas le rôle de cet espace |

## Travailler avec Git

Branches :

- `main` : version stable, celle de la démo.
- `develop` : intégration, on y fusionne le travail de chacun.
- `feature/p1-...`, `feature/p2-...`, `feature/p3-...`, `feature/p4-...` : une branche par personne et par tâche.

Premier démarrage :

```bash
git clone <lien-du-depot>
cd edoctorat
git checkout develop
git checkout -b feature/p1-entites      # remplacer par sa propre tâche
```

Chaque jour :

```bash
git pull origin develop                 # récupérer le travail des autres
git add .
git commit -m "Ajoute les entités Sujet et Professeur"
git push origin feature/p1-entites
```

Puis ouvrir une Pull Request vers `develop` sur GitHub. Une autre personne la relit avant la fusion.

## Règles

- Ne jamais pousser de secret : mot de passe MySQL, secret OAuth2, clé JWT, certificat `.p12`. Ils vont dans `backend/src/main/resources/application-local.properties` (ignoré par Git) ou dans des variables d'environnement.
- On garde les URLs d'API de l'ancien frontend Angular (tableau « Contrat d'API » du plan) et les noms de champs JSON de ses modèles.
- Pagination : `?limit=50&offset=0`, réponse `{count, next, previous, results}`.
- Avant chaque Pull Request : le backend démarre, `npm run build` passe, les endpoints ajoutés sont testés dans Postman.
