SET NAMES utf8mb4;

INSERT INTO auth_group (id, name) VALUES
    (1, 'candidat'),
    (2, 'professeur'),
    (3, 'directeur_labo'),
    (4, 'directeur_ced'),
    (5, 'directeur_pole'),
    (6, 'directeur_scolarite'),
    (7, 'coordonnateur_formation');

INSERT INTO candidat_pays (id, nom) VALUES
    (1, 'Maroc'),
    (2, 'Algérie'),
    (3, 'Tunisie'),
    (4, 'France'),
    (5, 'Sénégal');

INSERT INTO professeur_etablissement (idEtablissement, nomEtablissement) VALUES
    ('FSDM',  'Faculté des Sciences Dhar El Mehraz'),
    ('ENSAF', 'École Nationale des Sciences Appliquées de Fès'),
    ('FSTF',  'Faculté des Sciences et Techniques de Fès');

INSERT INTO directeur_pole_calendrier (id, action, dateDebut, dateFin, pour) VALUES
    (1, 'Proposition des sujets',     '2026-12-01', '2027-01-15', 'professeur'),
    (2, 'Candidature aux sujets',     '2026-12-01', '2027-01-31', 'candidat'),
    (3, 'Entretiens des commissions', '2027-02-01', '2027-02-28', 'professeur'),
    (4, 'Publication des résultats',  '2027-03-01', '2027-03-10', 'candidat'),
    (5, 'Inscription des doctorants', '2027-03-11', '2027-04-15', 'candidat');

INSERT INTO auth_user (id, password, last_login, is_superuser, username, first_name, last_name, email, is_staff, is_active, date_joined) VALUES
    (1, '!', NULL, 0, 'doumachaymae1@gmail.com',     'Chaymae', 'Douma',     'doumachaymae1@gmail.com',     1, 1, NOW()),
    (2, '!', NULL, 0, 'khadijabendada447@gmail.com', 'Khadija', 'Bendada',   'khadijabendada447@gmail.com', 1, 1, NOW()),
    (3, '!', NULL, 0, 'bennissmeryeme@gmail.com',    'Meryem',  'Bennis',    'bennissmeryeme@gmail.com',    1, 1, NOW()),
    (4, '!', NULL, 0, 'hasnaeelalaoui4@gmail.com',   'Hasnae',  'El Alaoui', 'hasnaeelalaoui4@gmail.com',   1, 1, NOW()),
    (5, '$2a$10$apKhwZujiU/NltCoGqnn3uKIRN/mQNuAggVgN/uYigoTW4mP2ntcS', NULL, 0, 'candidat1@example.com', 'Salma', 'Amrani',  'candidat1@example.com', 0, 1, NOW()),
    (6, '$2a$10$XtaFy4Bp5CvcYM3S3Pq39ufzo3PIDp3X29lA2J0XDRf7pPdnEkHIu', NULL, 0, 'candidat2@example.com', 'Omar',  'Berrada', 'candidat2@example.com', 0, 1, NOW()),
    (7, '$2a$10$dQ0iPO59PPmP.d6UfNlhEe7UUauj3oQdxVkzjHxCA5detTN2ks7wC', NULL, 0, 'candidat3@example.com', 'Imane', 'Fassi',   'candidat3@example.com', 0, 1, NOW());

INSERT INTO auth_user_groups (user_id, group_id) VALUES
    (1, 5), (1, 4), (1, 7),
    (2, 6),
    (3, 2), (3, 7),
    (4, 2), (4, 3),
    (5, 1), (6, 1), (7, 1);

INSERT INTO professeur_professeur (id, cin, telProfesseur, pathPhoto, grade, numSOM, nombreEncadrer, nombreProposer, etablissement_id, labo_id, user_id) VALUES
    (1, 'C100001', '0600000001', NULL, 'PES', 'SOM001', 5, 5, 'FSDM', NULL, 1),
    (2, 'C100002', '0600000002', NULL, 'PH',  'SOM002', 5, 5, 'FSDM', NULL, 3),
    (3, 'C100003', '0600000003', NULL, 'PES', 'SOM003', 5, 5, 'FSDM', NULL, 4);

INSERT INTO professeur_ced (id, description, pathImage, initiale, titre, directeur_id) VALUES
    (1, 'Centre d''études doctorales en sciences et technologies.', NULL, 'CED-ST', 'Sciences et Technologies', 1);

INSERT INTO professeur_laboratoire (id, nomLaboratoire, description, pathImage, initial, ced_id, directeur_id, etablissement_id) VALUES
    (1, 'Laboratoire d''Informatique et Modélisation', NULL, NULL, 'LIM', 1, 3, 'FSDM');

UPDATE professeur_professeur SET labo_id = 1 WHERE id IN (1, 2, 3);

INSERT INTO professeur_formationdoctorale (id, pathImage, initiale, titre, axeDeRecherche, dateAccreditation, ced_id, etablissement_id, coordonnateur_id) VALUES
    (1, NULL, 'IA', 'Informatique et Applications', 'Intelligence artificielle, données, systèmes distribués', '2023-09-01', 1, 'FSDM', 1),
    (2, NULL, 'PM', 'Physique et Matériaux',        'Matériaux, énergie, nanotechnologies',                    '2023-09-01', 1, 'FSDM', 2);

INSERT INTO professeur_sujet (id, titre, description, publier, coDirecteur_id, formationDoctorale_id, professeur_id) VALUES
    (1, 'Apprentissage profond pour l''imagerie médicale', 'Détection de pathologies sur images IRM.',   1, 2,    1, 3),
    (2, 'Traitement automatique de l''arabe dialectal',    'Modèles de langue pour la darija.',          1, NULL, 1, 3),
    (3, 'Sécurité des applications web',                   'Détection d''intrusions par apprentissage.', 1, 3,    1, 2),
    (4, 'Systèmes de recommandation explicables',          'Recommandation et transparence des modèles.', 0, NULL, 1, 2),
    (5, 'Big Data et agriculture de précision',            'Analyse de données de capteurs agricoles.',  1, NULL, 1, 1),
    (6, 'Matériaux pérovskites pour le photovoltaïque',    'Synthèse et caractérisation.',               1, 2,    2, 3),
    (7, 'Couches minces et propriétés optiques',           'Dépôt et mesures optiques.',                 0, NULL, 2, 2),
    (8, 'Nanocomposites pour le stockage d''énergie',      'Batteries et supercondensateurs.',           1, NULL, 2, 1);

INSERT INTO candidat_candidat (id, cne, cin, nomCandidatAr, prenomCandidatAr, adresse, adresseAr, sexe, villeDeNaissance, villeDeNaissanceAr, ville, dateDeNaissance, typeDeHandiCape, academie, telCandidat, pathCv, pathPhoto, etatDossier, situation_familiale, pays_id, user_id, fonctionaire) VALUES
   (1, 'R130000001', 'CD100001', 'العمراني', 'سلمى',  '12 rue Atlas, Fès',          'زنقة الأطلس 12، فاس',        'F', 'Fès',    'فاس',    'Fès',    '1999-04-12', NULL, 'Fès-Meknès', '0611111111', NULL, NULL, 0, 'Célibataire', 1, 5, 0),
   (2, 'R130000002', 'CD100002', 'برادة',    'عمر',   '5 avenue Hassan II, Meknès', 'شارع الحسن الثاني 5، مكناس', 'M', 'Meknès', 'مكناس',  'Meknès', '1998-09-30', NULL, 'Fès-Meknès', '0622222222', NULL, NULL, 0, 'Célibataire', 1, 6, 0),
   (3, 'R130000003', 'CD100003', 'الفاسي',   'إيمان', '8 bd Zerktouni, Rabat',      'شارع الزرقطوني 8، الرباط',   'F', 'Rabat',  'الرباط', 'Rabat',  '1997-01-20', NULL, 'Rabat-Salé', '0633333333', NULL, NULL, 0, 'Mariée',      1, 7, 1);
