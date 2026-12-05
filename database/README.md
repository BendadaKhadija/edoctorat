# Base de données — MySQL

Responsable : **Personne 1**.

| Fichier | Contenu |
| --- | --- |
| `schema.sql` | Création des tables, d'après `docs/schema-bdd.pdf` (mêmes noms de tables et de colonnes) |
| `data.sql` | Jeu de test : groupes, établissements, CED, formations, labos, professeurs, sujets, candidats, calendrier, pays |

Corrections à faire par rapport au PDF :

- ajouter les clés étrangères `professeur_professeur.user_id → auth_user.id` et `professeur_professeur.labo_id → professeur_laboratoire.id` ;
- mettre `AUTO_INCREMENT` sur `directeur_pole_calendrier.id` ;
- ne pas reprendre `auth_permission`, `auth_group_permissions`, `auth_user_user_permissions` (tables Django inutiles ici).

Pour tester la connexion Google, `data.sql` doit contenir l'adresse Gmail de chaque membre de l'équipe sur un compte du personnel.

## Installer

```bash
mysql -u root -p -e "CREATE DATABASE edoctorat CHARACTER SET utf8mb4"
mysql -u root -p edoctorat < database/schema.sql
mysql -u root -p edoctorat < database/data.sql
```
