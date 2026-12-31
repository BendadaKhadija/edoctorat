# Diagramme de la base de données

Généré à partir de `database/schema.sql` (23 tables, 37 clés étrangères).

| Fichier | Contenu |
|---|---|
| `diagramme-bdd.png` / `.svg` | Diagramme complet : toutes les colonnes avec leur type |
| `diagramme-bdd-simplifie.png` / `.svg` | Vue d'ensemble : tables et relations seulement (pour le rapport) |
| `*.dot` | Source Graphviz (`dot -Tpng diagramme-bdd.dot -o diagramme-bdd.png`) |

Légende : **PK** clé primaire (souligné), *FK* clé étrangère (italique), UQ unique, `?` colonne qui accepte NULL.
Une relation part de la clé primaire (trait) vers la clé étrangère (patte d'oie = plusieurs).

Les tables sont regroupées par domaine : comptes et rôles, structures de recherche,
sujets et commissions, candidats, concours (candidature → inscription), directeur de pôle.
