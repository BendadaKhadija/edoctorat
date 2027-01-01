-- Base existante : ajoute la spécialité au profil des professeurs (à lancer une seule fois).
-- Inutile après un schema.sql récent, qui contient déjà cette colonne.
ALTER TABLE professeur_professeur ADD COLUMN specialite VARCHAR(150) NULL DEFAULT NULL AFTER grade;
