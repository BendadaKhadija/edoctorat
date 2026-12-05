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
