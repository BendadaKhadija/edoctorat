SET NAMES utf8mb4;

-- Données de démonstration eDoctorat (USMBA).
-- Établissements, CED, formations doctorales et laboratoires : noms officiels de l'USMBA.
-- Professeurs (sauf les 4 comptes de l'équipe) et candidats : personnes fictives.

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
    (5, 'Sénégal'),
    (6, 'Mauritanie'),
    (7, 'Côte d''Ivoire'),
    (8, 'Mali'),
    (9, 'Niger'),
    (10, 'Burkina Faso'),
    (11, 'Guinée'),
    (12, 'Cameroun'),
    (13, 'Gabon'),
    (14, 'Tchad'),
    (15, 'Congo'),
    (16, 'République démocratique du Congo'),
    (17, 'Bénin'),
    (18, 'Togo'),
    (19, 'Madagascar'),
    (20, 'Comores'),
    (21, 'Djibouti'),
    (22, 'Égypte'),
    (23, 'Libye'),
    (24, 'Soudan'),
    (25, 'Palestine'),
    (26, 'Jordanie'),
    (27, 'Liban'),
    (28, 'Syrie'),
    (29, 'Irak'),
    (30, 'Yémen'),
    (31, 'Arabie saoudite'),
    (32, 'Émirats arabes unis'),
    (33, 'Qatar'),
    (34, 'Koweït'),
    (35, 'Turquie'),
    (36, 'Belgique'),
    (37, 'Espagne'),
    (38, 'Italie'),
    (39, 'Allemagne'),
    (40, 'Canada'),
    (41, 'États-Unis'),
    (42, 'Royaume-Uni'),
    (43, 'Chine'),
    (44, 'Autre');

-- Établissements de l'USMBA
INSERT INTO professeur_etablissement (idEtablissement, nomEtablissement) VALUES
    ('FSDM', 'Faculté des Sciences Dhar El Mehraz'),
    ('FSTF', 'Faculté des Sciences et Techniques de Fès'),
    ('ENSAF', 'École Nationale des Sciences Appliquées de Fès'),
    ('ESTF', 'École Supérieure de Technologie de Fès'),
    ('ENSF', 'École Normale Supérieure de Fès'),
    ('FMPMD', 'Faculté de Médecine, de Pharmacie et de Médecine Dentaire de Fès'),
    ('FPT', 'Faculté Polydisciplinaire de Taza'),
    ('FLSHDM', 'Faculté des Lettres et des Sciences Humaines Dhar El Mehraz'),
    ('FLSHS', 'Faculté des Lettres et des Sciences Humaines Saïss'),
    ('FSJES', 'Faculté des Sciences Juridiques, Économiques et Sociales de Fès'),
    ('ENCGF', 'École Nationale de Commerce et de Gestion de Fès'),
    ('FCHF', 'Faculté de Charia de Fès');

INSERT INTO directeur_pole_calendrier (id, action, actionAr, dateDebut, dateFin, pour) VALUES
    (1, 'Proposition des sujets', 'اقتراح المواضيع', '2026-12-01', '2027-01-15', 'professeur'),
    (2, 'Candidature aux sujets', 'الترشح للمواضيع', '2026-12-01', '2027-01-31', 'candidat'),
    (3, 'Entretiens des commissions', 'مقابلات اللجان', '2027-02-01', '2027-02-28', 'professeur'),
    (4, 'Publication des résultats', 'نشر النتائج', '2027-03-01', '2027-03-10', 'candidat'),
    (5, 'Inscription des doctorants', 'تسجيل طلبة الدكتوراه', '2027-03-11', '2027-04-15', 'candidat');

-- Comptes : 1-4 et 27 équipe (Google ; Hasnae a deux comptes : 27 professeur, 4 directeur de labo et professeur), 5-7 et 18-26 candidats (mot de passe = email), 8-17 professeurs fictifs (Google)
INSERT INTO auth_user (id, password, last_login, is_superuser, username, first_name, last_name, email, is_staff, is_active, date_joined) VALUES
    (1, '!', NULL, 0, 'doumachaymae1@gmail.com', 'Chaymae', 'Douma', 'doumachaymae1@gmail.com', 1, 1, '2026-11-20 09:00:00'),
    (2, '!', NULL, 0, 'khadijabendada447@gmail.com', 'Khadija', 'Bendada', 'khadijabendada447@gmail.com', 1, 1, '2026-11-20 09:00:00'),
    (3, '!', NULL, 0, 'bennissmeryeme@gmail.com', 'Meryem', 'Bennis', 'bennissmeryeme@gmail.com', 1, 1, '2026-11-20 09:00:00'),
    (4, '!', NULL, 0, 'hasnaeelalaoui4@gmail.com', 'Hasnae', 'El Alaoui', 'hasnaeelalaoui4@gmail.com', 1, 1, '2026-11-20 09:00:00'),
    (5, '$2a$10$jRb1DONG0wLI8XJFqQz1C.5PwVJNp9EcvIyZiQBB9Eg6MEBN2jblG', NULL, 0, 'candidat1@example.com', 'Salma', 'Amrani', 'candidat1@example.com', 0, 1, '2026-11-20 09:00:00'),
    (6, '$2a$10$Am69HlSL72gR9PCQNLPDSuOdJUgELSsjtki/qyrBah.9WZ8M2WppC', NULL, 0, 'candidat2@example.com', 'Omar', 'Berrada', 'candidat2@example.com', 0, 1, '2026-11-20 09:00:00'),
    (7, '$2a$10$o25tcPycx0nzU/lxj5qshe1Nnj.VenagROqEcqG7bF6oNyTzLxKmG', NULL, 0, 'candidat3@example.com', 'Imane', 'Fassi', 'candidat3@example.com', 0, 1, '2026-11-20 09:00:00'),
    (8, '!', NULL, 0, 'k.benjelloun@example.com', 'Karim', 'Benjelloun', 'k.benjelloun@example.com', 1, 1, '2026-11-20 09:00:00'),
    (9, '!', NULL, 0, 'n.tazi@example.com', 'Nadia', 'Tazi', 'n.tazi@example.com', 1, 1, '2026-11-20 09:00:00'),
    (10, '!', NULL, 0, 'y.alami@example.com', 'Youssef', 'Alami', 'y.alami@example.com', 1, 1, '2026-11-20 09:00:00'),
    (11, '!', NULL, 0, 'r.idrissi@example.com', 'Rachid', 'Idrissi', 'r.idrissi@example.com', 1, 1, '2026-11-20 09:00:00'),
    (12, '!', NULL, 0, 's.kettani@example.com', 'Samira', 'Kettani', 's.kettani@example.com', 1, 1, '2026-11-20 09:00:00'),
    (13, '!', NULL, 0, 'h.lahlou@example.com', 'Hicham', 'Lahlou', 'h.lahlou@example.com', 1, 1, '2026-11-20 09:00:00'),
    (14, '!', NULL, 0, 'l.chraibi@example.com', 'Laila', 'Chraibi', 'l.chraibi@example.com', 1, 1, '2026-11-20 09:00:00'),
    (15, '!', NULL, 0, 'm.sefrioui@example.com', 'Mounir', 'Sefrioui', 'm.sefrioui@example.com', 1, 1, '2026-11-20 09:00:00'),
    (16, '!', NULL, 0, 'fz.bennani@example.com', 'Fatima Zahra', 'Bennani', 'fz.bennani@example.com', 1, 1, '2026-11-20 09:00:00'),
    (17, '!', NULL, 0, 'a.tahiri@example.com', 'Abdelaziz', 'Tahiri', 'a.tahiri@example.com', 1, 1, '2026-11-20 09:00:00'),
    (18, '$2a$10$pQzlWQ/vTkaQO0aw.xyLMelJoAYX2OdxFccK8.fRzyOE/PJjutOCi', NULL, 0, 'candidat4@example.com', 'Anas', 'Ouazzani', 'candidat4@example.com', 0, 1, '2026-11-20 09:00:00'),
    (19, '$2a$10$SKtOE/rRUPI/18JL.ImnqOYEXMMpbatpLlKVqoqG1BmbljFwBQ4cS', NULL, 0, 'candidat5@example.com', 'Hiba', 'Saidi', 'candidat5@example.com', 0, 1, '2026-11-20 09:00:00'),
    (20, '$2a$10$hgzbIdHQLpdpSJB8CK0yEeE20J7Zh96u4VZBae.k8kVMN22mVA2a6', NULL, 0, 'candidat6@example.com', 'Mehdi', 'Kabbaj', 'candidat6@example.com', 0, 1, '2026-11-20 09:00:00'),
    (21, '$2a$10$R9wStIL3xcPBTWx1NtiZquiLOYyeJ3bxZAr/dZc.J33TP60mlFLMC', NULL, 0, 'candidat7@example.com', 'Sara', 'Lamrani', 'candidat7@example.com', 0, 1, '2026-11-20 09:00:00'),
    (22, '$2a$10$Si5eHChioojAZKk8fcLZEua7nit3OfFPiZjiimqdI2CQQQQOkVUP6', NULL, 0, 'candidat8@example.com', 'Yassine', 'Chafik', 'candidat8@example.com', 0, 1, '2026-11-20 09:00:00'),
    (23, '$2a$10$2xY/pK9sZ8TTDH6Paow7hO0G.NGnU1CIHzK5cEDljaLJUWQCR.Vhu', NULL, 0, 'candidat9@example.com', 'Khaoula', 'Bouzidi', 'candidat9@example.com', 0, 1, '2026-11-20 09:00:00'),
    (24, '$2a$10$aHNCXy.FfO5ldx4NQ4H9LevqRdT3JCNBEa4fPB2WTXa7ulxOXPUS6', NULL, 0, 'candidat10@example.com', 'Ayoub', 'Naciri', 'candidat10@example.com', 0, 1, '2026-11-20 09:00:00'),
    (25, '$2a$10$LLWzqbfI1tCA9nEVZ/xwge2Zy3taNL9VtHFVSOq.ByAzz8J9gAI1C', NULL, 0, 'candidat11@example.com', 'Aminata', 'Diallo', 'candidat11@example.com', 0, 1, '2026-11-20 09:00:00'),
    (26, '$2a$10$gLLhkMxzQ.epUvYfFowx3ujLEwKKGZPPIxgREg2FUp37/pC4FZ8be', NULL, 0, 'candidat12@example.com', 'Zakaria', 'Hamdouchi', 'candidat12@example.com', 0, 1, '2026-11-20 09:00:00'),
    (27, '!', NULL, 0, 'hasnae.elalaoui@usmba.ac.ma', 'Hasnae', 'El Alaoui', 'hasnae.elalaoui@usmba.ac.ma', 1, 1, '2026-11-20 09:00:00');

INSERT INTO auth_user_groups (user_id, group_id) VALUES
    (1, 5),
    (1, 4),
    (1, 7),
    (1, 2),
    (2, 6),
    (3, 2),
    (3, 7),
    (27, 2),
    (4, 2),
    (4, 3),
    (8, 2),
    (9, 2),
    (10, 2),
    (11, 2),
    (12, 2),
    (13, 2),
    (14, 2),
    (15, 2),
    (16, 2),
    (17, 2),
    (9, 3),
    (11, 3),
    (13, 3),
    (15, 3),
    (16, 4),
    (17, 4),
    (10, 7),
    (15, 7),
    (5, 1),
    (6, 1),
    (7, 1),
    (18, 1),
    (19, 1),
    (20, 1),
    (21, 1),
    (22, 1),
    (23, 1),
    (24, 1),
    (25, 1),
    (26, 1);

INSERT INTO professeur_professeur (id, cin, telProfesseur, pathPhoto, grade, numSOM, nombreEncadrer, nombreProposer, etablissement_id, labo_id, user_id) VALUES
    (1, 'C100001', '0600000001', NULL, 'PES', 'SOM001', 5, 5, 'FSTF', NULL, 1),
    (2, 'C100002', '0600000002', NULL, 'PH', 'SOM002', 5, 5, 'FSTF', NULL, 3),
    (3, 'C100003', '0600000003', NULL, 'PES', 'SOM003', 5, 5, 'FSTF', NULL, 27),
    (4, 'C100004', '0600000004', NULL, 'PA', 'SOM004', 5, 5, 'FSTF', NULL, 8),
    (5, 'C100005', '0600000005', NULL, 'PES', 'SOM005', 5, 5, 'ENSAF', NULL, 9),
    (6, 'C100006', '0600000006', NULL, 'PH', 'SOM006', 5, 5, 'ENSAF', NULL, 10),
    (7, 'C100007', '0600000007', NULL, 'PES', 'SOM007', 5, 5, 'FSTF', NULL, 11),
    (8, 'C100008', '0600000008', NULL, 'PH', 'SOM008', 5, 5, 'FSTF', NULL, 12),
    (9, 'C100009', '0600000009', NULL, 'PES', 'SOM009', 5, 5, 'FSTF', NULL, 13),
    (10, 'C100010', '0600000010', NULL, 'PA', 'SOM010', 5, 5, 'FSTF', NULL, 14),
    (11, 'C100011', '0600000011', NULL, 'PES', 'SOM011', 5, 5, 'FMPMD', NULL, 15),
    (12, 'C100012', '0600000012', NULL, 'PES', 'SOM012', 5, 5, 'FLSHDM', NULL, 16),
    (13, 'C100013', '0600000013', NULL, 'PES', 'SOM013', 5, 5, 'FSJES', NULL, 17),
    (14, 'C100014', '0600000014', NULL, 'PES', 'SOM014', 5, 5, 'FSTF', NULL, 4);

-- Les 3 CED de l'USMBA (Pôle des Études Doctorales)
INSERT INTO professeur_ced (id, description, pathImage, initiale, titre, directeur_id) VALUES
    (1, 'Centre d''études doctorales de l''USMBA pour les sciences, les sciences de l''ingénieur et les sciences de la santé.', NULL, 'CED-STSM', 'Sciences et Techniques et Sciences Médicales', 1),
    (2, 'Centre d''études doctorales de l''USMBA pour les lettres, les sciences humaines, les arts et les sciences de l''éducation.', NULL, 'CED-LSHASE', 'Lettres, Sciences Humaines, Arts et Sciences de l''Éducation', 12),
    (3, 'Centre d''études doctorales de l''USMBA pour le droit, l''économie, la gestion et la charia.', NULL, 'CED-SJESCG', 'Sciences Juridiques, Économiques, Sociales, Chariaa et Gestion', 13);

-- Laboratoires accrédités du CED Sciences et Techniques
INSERT INTO professeur_laboratoire (id, nomLaboratoire, description, pathImage, initial, ced_id, directeur_id, etablissement_id) VALUES
    (1, 'Systèmes Intelligents et Applications', 'Science des données, intelligence artificielle et systèmes intelligents.', NULL, 'SIA', 1, 14, 'FSTF'),
    (2, 'Intelligence Artificielle, Sciences de Données et Systèmes Émergents', 'Vision par ordinateur, apprentissage automatique et systèmes embarqués.', NULL, 'IASSE', 1, 5, 'ENSAF'),
    (3, 'Génie Mécanique', 'Conception, fabrication et maintenance des systèmes mécaniques.', NULL, 'GM', 1, 7, 'FSTF'),
    (4, 'Chimie Organique Appliquée', 'Synthèse organique, chimie verte et valorisation des ressources naturelles.', NULL, 'COA', 1, 9, 'FSTF'),
    (5, 'Épidémiologie et Recherche en Sciences de la Santé', 'Épidémiologie clinique et santé publique.', NULL, 'ERSS', 1, 11, 'FMPMD');

UPDATE professeur_professeur SET labo_id = 1 WHERE id IN (1, 2, 3, 4, 14);
UPDATE professeur_professeur SET labo_id = 2 WHERE id IN (5, 6);
UPDATE professeur_professeur SET labo_id = 3 WHERE id IN (7, 8);
UPDATE professeur_professeur SET labo_id = 4 WHERE id IN (9, 10);
UPDATE professeur_professeur SET labo_id = 5 WHERE id = 11;
UPDATE professeur_professeur SET specialite = 'Intelligence artificielle' WHERE id IN (2, 3, 5, 14);
UPDATE professeur_professeur SET specialite = 'Informatique' WHERE id IN (1, 4, 6);
UPDATE professeur_professeur SET specialite = 'Génie mécanique' WHERE id IN (7, 8);
UPDATE professeur_professeur SET specialite = 'Chimie organique' WHERE id IN (9, 10);
UPDATE professeur_professeur SET specialite = 'Épidémiologie' WHERE id = 11;

-- Les 20 formations doctorales accréditées de l'USMBA
INSERT INTO professeur_formationdoctorale (id, pathImage, initiale, titre, axeDeRecherche, dateAccreditation, ced_id, etablissement_id, coordonnateur_id) VALUES
    (1, NULL, 'SISPMI', 'Sciences de l''Ingénieur, Sciences Physiques, Mathématiques et Informatique', 'Informatique, mathématiques appliquées, génie mécanique et énergie', '2021-06-01', 1, 'FSTF', 1),
    (2, NULL, 'SGMTV', 'Sciences et Génie de la Matière, de la Terre et de la Vie', 'Chimie, sciences de la terre, biologie et environnement', '2021-06-01', 1, 'FSTF', 2),
    (3, NULL, 'ST', 'Sciences et Techniques', 'Mathématiques, physique, chimie, biologie et géologie', '2021-06-01', 1, 'FSDM', NULL),
    (4, NULL, 'SITCI', 'Sciences de l''Ingénieur, Technologies et Culture Industrielle', 'Intelligence artificielle, systèmes embarqués et génie industriel', '2021-06-01', 1, 'ENSAF', 6),
    (5, NULL, 'SMPRT', 'Sciences Médicales et Pharmaceutiques et Recherche Translationnelle', 'Épidémiologie, recherche clinique et biomédicale', '2021-06-01', 1, 'FMPMD', 11),
    (6, NULL, 'STI', 'Sciences et Techniques et Innovation', 'Sciences fondamentales et innovation technologique', '2021-06-01', 1, 'FPT', NULL),
    (7, NULL, 'SSIME', 'Sciences, Sciences de l''Ingénierie et Métiers d''Enseignement', 'Didactique des sciences et ingénierie pédagogique', '2021-06-01', 1, 'ENSF', NULL),
    (8, NULL, 'LLFSC', 'Langues, Littérature et Formes Symboliques et Culturelles', 'Langues, littératures et cultures', '2021-06-01', 2, 'FLSHDM', NULL),
    (9, NULL, 'MPDHT', 'Mécanismes de pensée et Dynamiques Humaines et Territoriales', 'Philosophie, sociologie et géographie', '2021-06-01', 2, 'FLSHDM', NULL),
    (10, NULL, 'RADT', 'Ressources, Aménagement et Développement Territorial', 'Géographie et aménagement du territoire', '2021-06-01', 2, 'FLSHS', NULL),
    (11, NULL, 'LLCM', 'Langues, Littérature, Communication et Media', 'Langues, communication et médias', '2021-06-01', 2, 'FLSHS', NULL),
    (12, NULL, 'HPSRS', 'Histoire, Patrimoine, et Sciences Religieuses et Sociales', 'Histoire, patrimoine et sciences sociales', '2021-06-01', 2, 'FLSHS', NULL),
    (13, NULL, 'EHLL', 'Espace, Histoire, Langues et Littérature', 'Études territoriales, historiques et littéraires', '2021-06-01', 2, 'FPT', NULL),
    (14, NULL, 'SEPLS', 'Sciences de l''Éducation, Psychologie, Langues, Sciences Sociales et Sciences Islamiques', 'Sciences de l''éducation et psychologie', '2021-06-01', 2, 'ENSF', NULL),
    (15, NULL, 'DPUB', 'Droit Public', 'Droit constitutionnel, administratif et international', '2021-06-01', 3, 'FSJES', NULL),
    (16, NULL, 'DPRI', 'Droit Privé', 'Droit des affaires, droit civil et droit de la famille', '2021-06-01', 3, 'FSJES', NULL),
    (17, NULL, 'SEG', 'Sciences Économiques et Gestion', 'Économie, finance et gestion', '2021-06-01', 3, 'FSJES', NULL),
    (18, NULL, 'MO', 'Management des Organisations', 'Management, marketing et entrepreneuriat', '2021-06-01', 3, 'ENCGF', NULL),
    (19, NULL, 'CDQS', 'Charia, Droit et Questions de Société', 'Charia et droit', '2021-06-01', 3, 'FCHF', NULL),
    (20, NULL, 'EJPE', 'Études juridiques, politiques et économiques', 'Droit, science politique et économie', '2021-06-01', 3, 'FPT', NULL);

-- Sujets de thèse (4, 7 et 14 ne sont pas encore publiés)
INSERT INTO professeur_sujet (id, titre, description, publier, coDirecteur_id, formationDoctorale_id, professeur_id) VALUES
    (1, 'Apprentissage profond pour la détection de pathologies sur images IRM', 'Conception de réseaux de neurones convolutifs pour l''aide au diagnostic à partir d''images IRM cérébrales.', 1, 2, 1, 3),
    (2, 'Traitement automatique de la darija marocaine par modèles de langue', 'Constitution d''un corpus de darija écrite et adaptation de modèles de langue pour la classification et la traduction.', 1, NULL, 1, 3),
    (3, 'Détection d''intrusions dans les applications web par apprentissage automatique', 'Analyse des journaux HTTP et détection d''attaques par méthodes supervisées et non supervisées.', 1, 3, 1, 2),
    (4, 'Systèmes de recommandation explicables pour l''orientation universitaire', 'Recommandation de parcours aux étudiants avec des explications compréhensibles par l''utilisateur.', 0, NULL, 1, 2),
    (5, 'Analyse de données massives de capteurs pour l''agriculture de précision', 'Collecte et traitement de données de capteurs (sol, météo) pour optimiser l''irrigation dans la région de Saïss.', 1, NULL, 1, 1),
    (6, 'Optimisation de tournées de véhicules par métaheuristiques hybrides', 'Résolution de problèmes de tournées avec fenêtres de temps par combinaison d''algorithmes génétiques et de recherche locale.', 1, 1, 1, 4),
    (7, 'Comportement en fatigue des pièces obtenues par fabrication additive', 'Caractérisation expérimentale et modélisation de la durée de vie de pièces imprimées en 3D.', 0, NULL, 1, 7),
    (8, 'Jumeau numérique pour la maintenance prédictive des machines tournantes', 'Modèle numérique couplé aux mesures vibratoires pour prévoir les défaillances.', 1, 7, 1, 8),
    (9, 'Synthèse de nouveaux hétérocycles à activité antibactérienne', 'Synthèse, caractérisation et évaluation biologique de dérivés hétérocycliques.', 1, NULL, 2, 9),
    (10, 'Valorisation des margines d''huile d''olive par des procédés verts', 'Extraction de composés phénoliques et traitement des effluents des huileries de la région.', 1, 9, 2, 10),
    (11, 'Inhibiteurs de corrosion biosourcés pour l''acier en milieu acide', 'Étude électrochimique d''extraits végétaux comme inhibiteurs de corrosion.', 1, NULL, 2, 9),
    (12, 'Vision par ordinateur embarquée pour la sécurité routière', 'Détection temps réel de piétons et de panneaux sur cartes embarquées à faible consommation.', 1, NULL, 4, 5),
    (13, 'Apprentissage fédéré et protection des données de santé', 'Entraînement de modèles entre hôpitaux sans partage des données des patients.', 1, 5, 4, 6),
    (14, 'Détection de fausses informations en arabe sur les réseaux sociaux', 'Classification de publications en arabe standard et dialectal selon leur fiabilité.', 0, NULL, 4, 5),
    (15, 'Facteurs de risque du diabète de type 2 dans la région Fès-Meknès', 'Étude épidémiologique transversale en population générale.', 1, NULL, 5, 11),
    (16, 'Épidémiologie des cancers digestifs à partir d''un registre hospitalier', 'Analyse des tendances d''incidence et de survie des cancers digestifs.', 1, NULL, 5, 11);

-- Candidats fictifs (mot de passe = adresse email)
INSERT INTO candidat_candidat (id, cne, cin, nomCandidatAr, prenomCandidatAr, adresse, adresseAr, sexe, villeDeNaissance, villeDeNaissanceAr, ville, dateDeNaissance, typeDeHandiCape, academie, telCandidat, pathCv, pathPhoto, etatDossier, situation_familiale, pays_id, user_id, fonctionaire) VALUES
    (1, 'R130000001', 'CD100001', 'العمراني', 'سلمى', '12 rue Atlas, Fès', 'زنقة الأطلس 12، فاس', 'F', 'Fès', 'فاس', 'Fès', '1999-04-12', NULL, 'Fès-Meknès', '0611111111', NULL, NULL, 1, 'Célibataire', 1, 5, 0),
    (2, 'R130000002', 'CD100002', 'برادة', 'عمر', '5 avenue Hassan II, Meknès', 'شارع الحسن الثاني 5، مكناس', 'M', 'Meknès', 'مكناس', 'Meknès', '1998-09-30', NULL, 'Fès-Meknès', '0622222222', NULL, NULL, 1, 'Célibataire', 1, 6, 0),
    (3, 'R130000003', 'CD100003', 'الفاسي', 'إيمان', '8 bd Zerktouni, Rabat', 'شارع الزرقطوني 8، الرباط', 'F', 'Rabat', 'الرباط', 'Rabat', '1997-01-20', NULL, 'Rabat-Salé-Kénitra', '0633333333', NULL, NULL, 1, 'Mariée', 1, 7, 1),
    (4, 'R130000004', 'CD100004', 'الوزاني', 'أنس', '17 rue Moulay Youssef, Taza', 'زنقة مولاي يوسف 17، تازة', 'M', 'Taza', 'تازة', 'Taza', '1998-03-02', NULL, 'Fès-Meknès', '0644444444', NULL, NULL, 1, 'Célibataire', 1, 18, 0),
    (5, 'R130000005', 'CD100005', 'السعيدي', 'هبة', '3 rue Ibn Khaldoun, Fès', 'زنقة ابن خلدون 3، فاس', 'F', 'Fès', 'فاس', 'Fès', '1999-11-08', NULL, 'Fès-Meknès', '0655555555', NULL, NULL, 1, 'Célibataire', 1, 19, 0),
    (6, 'R130000006', 'CD100006', 'القباج', 'مهدي', '22 avenue Mohammed V, Sefrou', 'شارع محمد الخامس 22، صفرو', 'M', 'Sefrou', 'صفرو', 'Sefrou', '1996-06-14', NULL, 'Fès-Meknès', '0666666666', NULL, NULL, 1, 'Marié', 1, 20, 1),
    (7, 'R130000007', 'CD100007', 'اللمراني', 'سارة', '9 rue des Cèdres, Ifrane', 'زنقة الأرز 9، إفران', 'F', 'Ifrane', 'إفران', 'Ifrane', '1998-01-25', NULL, 'Fès-Meknès', '0677777777', NULL, NULL, 1, 'Célibataire', 1, 21, 0),
    (8, 'R130000008', 'CD100008', 'شفيق', 'ياسين', '14 bd Allal El Fassi, Oujda', 'شارع علال الفاسي 14، وجدة', 'M', 'Oujda', 'وجدة', 'Oujda', '1997-07-19', NULL, 'Oriental', '0688888888', NULL, NULL, 1, 'Célibataire', 1, 22, 0),
    (9, 'R130000009', 'CD100009', 'البوزيدي', 'خولة', '30 rue Rouamzine, Meknès', 'زنقة الروامزين 30، مكناس', 'F', 'Meknès', 'مكناس', 'Meknès', '1999-05-03', NULL, 'Fès-Meknès', '0699999999', NULL, NULL, 1, 'Célibataire', 1, 23, 0),
    (10, 'R130000010', 'CD100010', 'الناصري', 'أيوب', '6 avenue Yacoub El Mansour, Marrakech', 'شارع يعقوب المنصور 6، مراكش', 'M', 'Marrakech', 'مراكش', 'Marrakech', '1995-12-11', NULL, 'Marrakech-Safi', '0610101010', NULL, NULL, 1, 'Marié', 1, 24, 1),
    (11, 'E220000011', 'SN204511', 'ديالو', 'أميناتا', 'Cité universitaire Fès-Saïss, Fès', 'الحي الجامعي فاس سايس، فاس', 'F', 'Dakar', 'داكار', 'Fès', '1998-08-21', NULL, 'Fès-Meknès', '0612121212', NULL, NULL, 1, 'Célibataire', 5, 25, 0),
    (12, 'R130000012', 'CD100012', 'الحمدوشي', 'زكرياء', '41 route dImouzzer, Fès', 'طريق إيموزار 41، فاس', 'M', 'Fès', 'فاس', 'Fès', '1997-02-27', NULL, 'Fès-Meknès', '0613131313', NULL, NULL, 1, 'Célibataire', 1, 26, 0);

-- Parcours : bac, licence, master
INSERT INTO candidat_diplome (id, intitule, type, dateCommission, mention, pays, etablissement, specialite, ville, province, moyen_generale, candidat_id) VALUES
    (1, 'Baccalauréat Sciences Maths A', 'BAC', '2017-07-01', 'Bien', 'Maroc', 'Lycée de Fès', 'Sciences Maths A', 'Fès', 'Fès-Meknès', 14.5, 1),
    (2, 'Licence Informatique', 'LICENCE', '2020-07-15', 'Assez bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Informatique', 'Fès', 'Fès-Meknès', 13.1, 1),
    (3, 'Master Sciences et Techniques Systèmes Intelligents et Réseaux', 'MASTER_EN_SCIENCE_TECHNIQUE', '2022-07-20', 'Bien', 'Maroc', 'Faculté des Sciences et Techniques de Fès', 'Sciences et Techniques Systèmes Intelligents et Réseaux', 'Fès', 'Fès-Meknès', 15.2, 1),
    (4, 'Baccalauréat Sciences Maths B', 'BAC', '2016-07-01', 'Bien', 'Maroc', 'Lycée de Meknès', 'Sciences Maths B', 'Meknès', 'Fès-Meknès', 14.5, 2),
    (5, 'Licence Mathématiques et Informatique', 'LICENCE', '2019-07-15', 'Assez bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Mathématiques et Informatique', 'Fès', 'Fès-Meknès', 13.1, 2),
    (6, 'Master Informatique Décisionnelle', 'MASTER', '2021-07-20', 'Assez bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Informatique Décisionnelle', 'Fès', 'Fès-Meknès', 13.8, 2),
    (7, 'Baccalauréat Sciences Physiques et Chimiques', 'BAC', '2015-07-01', 'Bien', 'Maroc', 'Lycée de Rabat', 'Sciences Physiques et Chimiques', 'Rabat', 'Rabat-Salé-Kénitra', 14.5, 3),
    (8, 'Licence Informatique', 'LICENCE', '2018-07-15', 'Assez bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Informatique', 'Fès', 'Fès-Meknès', 13.1, 3),
    (9, 'Master Sécurité des Systèmes d''Information', 'MASTER', '2020-07-20', 'Tres bien', 'Maroc', 'École Nationale des Sciences Appliquées de Fès', 'Sécurité des Systèmes d''Information', 'Fès', 'Fès-Meknès', 16.1, 3),
    (10, 'Baccalauréat Sciences Maths A', 'BAC', '2016-07-01', 'Bien', 'Maroc', 'Lycée de Taza', 'Sciences Maths A', 'Taza', 'Fès-Meknès', 14.5, 4),
    (11, 'Licence Mathématiques et Informatique', 'LICENCE', '2019-07-15', 'Assez bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Mathématiques et Informatique', 'Fès', 'Fès-Meknès', 13.1, 4),
    (12, 'Cycle Ingénieur Génie Informatique', 'CI', '2021-07-20', 'Bien', 'Maroc', 'École Nationale des Sciences Appliquées de Fès', 'Ingénieur Génie Informatique', 'Fès', 'Fès-Meknès', 14.6, 4),
    (13, 'Baccalauréat Sciences Physiques et Chimiques', 'BAC', '2017-07-01', 'Bien', 'Maroc', 'Lycée de Fès', 'Sciences Physiques et Chimiques', 'Fès', 'Fès-Meknès', 14.5, 5),
    (14, 'Licence Chimie', 'LICENCE', '2020-07-15', 'Assez bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Chimie', 'Fès', 'Fès-Meknès', 13.1, 5),
    (15, 'Master Chimie Organique et Analytique', 'MASTER', '2022-07-20', 'Tres bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Chimie Organique et Analytique', 'Fès', 'Fès-Meknès', 16.4, 5),
    (16, 'Baccalauréat Sciences de la Vie et de la Terre', 'BAC', '2014-07-01', 'Bien', 'Maroc', 'Lycée de Sefrou', 'Sciences de la Vie et de la Terre', 'Sefrou', 'Fès-Meknès', 14.5, 6),
    (17, 'Licence Chimie', 'LICENCE', '2017-07-15', 'Assez bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Chimie', 'Fès', 'Fès-Meknès', 13.1, 6),
    (18, 'Master Sciences et Techniques Chimie Appliquée', 'MASTER_EN_SCIENCE_TECHNIQUE', '2019-07-20', 'Bien', 'Maroc', 'Faculté des Sciences et Techniques de Fès', 'Sciences et Techniques Chimie Appliquée', 'Fès', 'Fès-Meknès', 14.9, 6),
    (19, 'Baccalauréat Sciences Physiques et Chimiques', 'BAC', '2016-07-01', 'Bien', 'Maroc', 'Lycée de Ifrane', 'Sciences Physiques et Chimiques', 'Ifrane', 'Fès-Meknès', 14.5, 7),
    (20, 'Licence Chimie', 'LICENCE', '2019-07-15', 'Assez bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Chimie', 'Fès', 'Fès-Meknès', 13.1, 7),
    (21, 'Master Génie des Procédés et Environnement', 'MASTER', '2021-07-20', 'Assez bien', 'Maroc', 'Faculté des Sciences et Techniques de Fès', 'Génie des Procédés et Environnement', 'Fès', 'Fès-Meknès', 13.5, 7),
    (22, 'Baccalauréat Sciences et Technologies Electriques', 'BAC', '2015-07-01', 'Bien', 'Maroc', 'Lycée de Oujda', 'Sciences et Technologies Electriques', 'Oujda', 'Oriental', 14.5, 8),
    (23, 'Licence Génie Électrique', 'LICENCE', '2018-07-15', 'Assez bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Génie Électrique', 'Fès', 'Fès-Meknès', 13.1, 8),
    (24, 'Cycle Ingénieur Systèmes Embarqués', 'CI', '2020-07-20', 'Bien', 'Maroc', 'École Nationale des Sciences Appliquées de Fès', 'Ingénieur Systèmes Embarqués', 'Fès', 'Fès-Meknès', 15.0, 8),
    (25, 'Baccalauréat Sciences de la Vie et de la Terre', 'BAC', '2017-07-01', 'Bien', 'Maroc', 'Lycée de Meknès', 'Sciences de la Vie et de la Terre', 'Meknès', 'Fès-Meknès', 14.5, 9),
    (26, 'Licence Biologie', 'LICENCE', '2020-07-15', 'Assez bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Biologie', 'Fès', 'Fès-Meknès', 13.1, 9),
    (27, 'Master Biostatistique et Santé Publique', 'MASTER', '2022-07-20', 'Bien', 'Maroc', 'Faculté de Médecine, de Pharmacie et de Médecine Dentaire de Fès', 'Biostatistique et Santé Publique', 'Fès', 'Fès-Meknès', 14.7, 9),
    (28, 'Baccalauréat Sciences de la Vie et de la Terre', 'BAC', '2013-07-01', 'Bien', 'Maroc', 'Lycée de Marrakech', 'Sciences de la Vie et de la Terre', 'Marrakech', 'Marrakech-Safi', 14.5, 10),
    (29, 'Doctorat en Médecine', 'DOCTORATE_EN_MEDICINE', '2020-07-20', 'Tres bien', 'Maroc', 'Faculté de Médecine, de Pharmacie et de Médecine Dentaire de Fès', 'en Médecine', 'Fès', 'Fès-Meknès', 16.8, 10),
    (30, 'Baccalauréat Sciences Maths A', 'BAC', '2016-07-01', 'Bien', 'Sénégal', 'Lycée de Dakar', 'Sciences Maths A', 'Dakar', 'Dakar', 14.5, 11),
    (31, 'Licence Informatique', 'LICENCE', '2019-07-15', 'Assez bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Informatique', 'Fès', 'Fès-Meknès', 13.1, 11),
    (32, 'Master Data Science', 'MASTER', '2021-07-20', 'Tres bien', 'Maroc', 'Faculté des Sciences et Techniques de Fès', 'Data Science', 'Fès', 'Fès-Meknès', 16.0, 11),
    (33, 'Baccalauréat Sciences et Technologies Mecaniques', 'BAC', '2015-07-01', 'Bien', 'Maroc', 'Lycée de Fès', 'Sciences et Technologies Mecaniques', 'Fès', 'Fès-Meknès', 14.5, 12),
    (34, 'Licence Génie Mécanique', 'LICENCE', '2018-07-15', 'Assez bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Génie Mécanique', 'Fès', 'Fès-Meknès', 13.1, 12),
    (35, 'Master Génie Mécanique et Productique', 'MASTER_EN_SCIENCE_TECHNIQUE', '2020-07-20', 'Bien', 'Maroc', 'Faculté des Sciences et Techniques de Fès', 'Génie Mécanique et Productique', 'Fès', 'Fès-Meknès', 14.3, 12);

-- Candidatures (3 sujets maximum par candidat)
INSERT INTO candidat_postuler (id, pathFile, candidat_id, sujet_id) VALUES
    (1, NULL, 1, 1),
    (2, NULL, 1, 3),
    (3, NULL, 1, 5),
    (4, NULL, 2, 1),
    (5, NULL, 2, 2),
    (6, NULL, 3, 3),
    (7, NULL, 3, 5),
    (8, NULL, 3, 6),
    (9, NULL, 4, 1),
    (10, NULL, 4, 12),
    (11, NULL, 5, 9),
    (12, NULL, 5, 10),
    (13, NULL, 6, 9),
    (14, NULL, 6, 11),
    (15, NULL, 7, 10),
    (16, NULL, 7, 11),
    (17, NULL, 7, 2),
    (18, NULL, 8, 12),
    (19, NULL, 8, 13),
    (20, NULL, 9, 13),
    (21, NULL, 9, 15),
    (22, NULL, 10, 15),
    (23, NULL, 10, 16),
    (24, NULL, 11, 5),
    (25, NULL, 11, 6),
    (26, NULL, 12, 2),
    (27, NULL, 12, 8);

INSERT INTO professeur_commission (id, dateCommission, lieu, heure, labo_id) VALUES
    (1, '2026-12-15', 'Salle de réunion du laboratoire SIA, FST Fès', '09:30:00', 1),
    (2, '2026-12-17', 'Salle de réunion du laboratoire SIA, FST Fès', '14:00:00', 1),
    (3, '2026-12-16', 'Salle des conseils, FST Fès', '10:00:00', 4),
    (4, '2027-02-10', 'Amphi B, FST Fès', '10:00:00', 1),
    (5, '2027-02-12', 'Salle 12, ENSA Fès', '09:00:00', 2);

-- Membres (le directeur et le co-directeur de chaque sujet en font partie)
INSERT INTO professeur_commission_professeurs (commission_id, professeur_id) VALUES
    (1, 1),
    (1, 2),
    (1, 3),
    (2, 1),
    (2, 4),
    (3, 9),
    (3, 10),
    (4, 2),
    (4, 3),
    (5, 5),
    (5, 6);

-- Évaluations : LP = liste principale, LA = liste d'attente, AUCUN = non retenu, REJETE = dossier refusé, ABSENT = absent à l'entretien
INSERT INTO professeur_examiner (id, decision, noteDossier, noteEntretien, noteEcrite, langueDossier, langueEntretien, publier, commission_id, sujet_id, candidat_id, valider) VALUES
    (1, 'LP', 16.5, 17, 15, 'Français', 'Français', 1, 1, 1, 1, 1),
    (2, 'LA', 14, 13, 12, 'Français', 'Français', 1, 1, 1, 2, 1),
    (3, 'REJETE', 10, NULL, NULL, 'Français', NULL, 0, 1, 1, 4, 1),
    (4, 'LP', 16, 16, 15, 'Français', 'Français', 1, 1, 3, 3, 1),
    (5, 'LA', 15, 14, 13, 'Français', 'Français', 1, 1, 3, 1, 1),
    (6, 'LP', 17, 16, 16, 'Français', 'Français', 0, 2, 5, 11, 1),
    (7, 'LA', 14.5, 14, 13, 'Français', 'Français', 0, 2, 5, 3, 1),
    (8, 'ABSENT', 11, NULL, NULL, 'Français', NULL, 0, 2, 5, 1, 1),
    (9, 'LP', 15.5, 15, 14, 'Français', 'Français', 0, 2, 6, 3, 1),
    (10, 'LA', 14, 13, 13, 'Français', 'Français', 0, 2, 6, 11, 1),
    (11, 'LP', 17, 17, 16, 'Français', 'Français', 1, 3, 9, 5, 1),
    (12, 'LA', 14, 14, 13, 'Français', 'Français', 1, 3, 9, 6, 1),
    (13, 'LP', 15, 16, 14, 'Français', 'Français', 1, 3, 10, 7, 1),
    (14, 'LA', 14, 13, 12, 'Français', 'Français', 1, 3, 10, 5, 1),
    (15, 'LP', 16, 15, 15, 'Français', 'Français', 1, 3, 11, 6, 1),
    (16, 'AUCUN', 10, 11, 9, 'Français', 'Français', 0, 3, 11, 7, 1),
    (17, NULL, NULL, NULL, NULL, NULL, NULL, 0, 4, 2, 2, 0),
    (18, NULL, NULL, NULL, NULL, NULL, NULL, 0, 4, 2, 7, 0),
    (19, NULL, NULL, NULL, NULL, NULL, NULL, 0, 4, 2, 12, 0),
    (20, NULL, NULL, NULL, NULL, NULL, NULL, 0, 5, 12, 4, 0),
    (21, NULL, NULL, NULL, NULL, NULL, NULL, 0, 5, 12, 8, 0),
    (22, NULL, NULL, NULL, NULL, NULL, NULL, 0, 5, 13, 8, 0),
    (23, NULL, NULL, NULL, NULL, NULL, NULL, 0, 5, 13, 9, 0);

-- Candidats retenus pour l'entretien
INSERT INTO professeur_selection (commission_id, sujet_id, candidat_id, selected, verrouillee, notification_envoyee, notification_date, notification_etat) VALUES
    (1, 1, 1, 1, 1, 1, '2026-12-15 08:00:00', 'CREEE'),
    (1, 1, 2, 1, 1, 1, '2026-12-15 08:00:00', 'CREEE'),
    (1, 1, 4, 0, 1, 0, NULL, NULL),
    (1, 3, 3, 1, 1, 1, '2026-12-15 08:00:00', 'CREEE'),
    (1, 3, 1, 1, 1, 1, '2026-12-15 08:00:00', 'CREEE'),
    (2, 5, 11, 1, 1, 1, '2026-12-17 08:00:00', 'CREEE'),
    (2, 5, 3, 1, 1, 1, '2026-12-17 08:00:00', 'CREEE'),
    (2, 5, 1, 1, 1, 1, '2026-12-17 08:00:00', 'CREEE'),
    (2, 6, 3, 1, 1, 1, '2026-12-17 08:00:00', 'CREEE'),
    (2, 6, 11, 1, 1, 1, '2026-12-17 08:00:00', 'CREEE'),
    (3, 9, 5, 1, 1, 1, '2026-12-16 08:00:00', 'CREEE'),
    (3, 9, 6, 1, 1, 1, '2026-12-16 08:00:00', 'CREEE'),
    (3, 10, 7, 1, 1, 1, '2026-12-16 08:00:00', 'CREEE'),
    (3, 10, 5, 1, 1, 1, '2026-12-16 08:00:00', 'CREEE'),
    (3, 11, 6, 1, 1, 1, '2026-12-16 08:00:00', 'CREEE'),
    (3, 11, 7, 1, 1, 1, '2026-12-16 08:00:00', 'CREEE'),
    (4, 2, 2, 1, 1, 1, '2026-12-22 08:00:00', 'CREEE'),
    (4, 2, 7, 1, 1, 1, '2026-12-22 08:00:00', 'CREEE'),
    (4, 2, 12, 1, 1, 1, '2026-12-22 08:00:00', 'CREEE');

INSERT INTO professeur_selection_workflow (commission_id, sujet_id, verrouillee) VALUES
    (1, 1, 1),
    (1, 3, 1),
    (2, 5, 1),
    (2, 6, 1),
    (3, 9, 1),
    (3, 10, 1),
    (3, 11, 1),
    (4, 2, 1);

-- Convocations et résultats publiés
INSERT INTO candidat_notification (id, type, etat, dateEnvoi, candidat_id, commission_id, sujet_id) VALUES
    (1, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-15 08:00:00', 1, 1, 1),
    (2, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-15 08:00:00', 2, 1, 1),
    (3, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-15 08:00:00', 3, 1, 3),
    (4, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-15 08:00:00', 1, 1, 3),
    (5, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-17 08:00:00', 11, 2, 5),
    (6, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-17 08:00:00', 3, 2, 5),
    (7, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-17 08:00:00', 1, 2, 5),
    (8, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-17 08:00:00', 3, 2, 6),
    (9, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-17 08:00:00', 11, 2, 6),
    (10, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-16 08:00:00', 5, 3, 9),
    (11, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-16 08:00:00', 6, 3, 9),
    (12, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-16 08:00:00', 7, 3, 10),
    (13, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-16 08:00:00', 5, 3, 10),
    (14, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-16 08:00:00', 6, 3, 11),
    (15, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-16 08:00:00', 7, 3, 11),
    (16, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-22 08:00:00', 2, 4, 2),
    (17, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-22 08:00:00', 7, 4, 2),
    (18, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-22 08:00:00', 12, 4, 2),
    (19, 'RESULTAT', 'EN_ATTENTE', '2026-12-20 10:00:00', 1, 1, 1),
    (20, 'RESULTAT', 'EN_ATTENTE', '2026-12-20 10:00:00', 2, 1, 1),
    (21, 'RESULTAT', 'EN_ATTENTE', '2026-12-20 10:00:00', 3, 1, 3),
    (22, 'RESULTAT', 'EN_ATTENTE', '2026-12-20 10:00:00', 1, 1, 3),
    (23, 'RESULTAT', 'EN_ATTENTE', '2026-12-20 10:00:00', 5, 3, 9),
    (24, 'RESULTAT', 'EN_ATTENTE', '2026-12-20 10:00:00', 6, 3, 9),
    (25, 'RESULTAT', 'EN_ATTENTE', '2026-12-20 10:00:00', 7, 3, 10),
    (26, 'RESULTAT', 'EN_ATTENTE', '2026-12-20 10:00:00', 5, 3, 10),
    (27, 'RESULTAT', 'EN_ATTENTE', '2026-12-20 10:00:00', 6, 3, 11);

-- Décisions du conseil qui autorisent la publication des listes
INSERT INTO directeur_pole_decision_conseil (id, dateConseil, reference, liste, observation, dateSaisie) VALUES
    (1, '2026-12-19', 'CED-STSM/2026/12', 'LP', 'Validation de la liste principale proposée par les commissions des laboratoires SIA et COA.', '2026-12-19 16:00:00'),
    (2, '2026-12-19', 'CED-STSM/2026/13', 'LA', 'Validation de la liste d''attente proposée par les commissions des laboratoires SIA et COA.', '2026-12-19 16:05:00');

-- Inscriptions des admis en liste principale
INSERT INTO professeur_inscription (id, dateDiposeDossier, remarque, valider, candidat_id, sujet_id) VALUES
    (1, '2026-12-21', 'Dossier complet', 1, 1, 1),
    (2, '2026-12-22', NULL, 0, 3, 3),
    (3, '2026-12-21', 'Dossier complet', 1, 5, 9),
    (4, '2026-12-23', 'Dossier complet', 1, 6, 11),
    (5, '2026-12-24', 'Attestation de master manquante', 0, 7, 10);

