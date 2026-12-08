SET NAMES utf8mb4;

INSERT INTO auth_group (id, name) VALUES
                                      (1, 'candidat'),
                                      (2, 'professeur'),
                                      (3, 'directeur_labo'),
                                      (4, 'directeur_ced'),
                                      (5, 'directeur_pole'),
                                      (6, 'directeur_scolarite');

INSERT INTO candidat_pays (id, nom) VALUES
                                        (1, 'Maroc'),
                                        (2, 'Algérie'),
                                        (3, 'Tunisie'),
                                        (4, 'France'),
                                        (5, 'Sénégal');