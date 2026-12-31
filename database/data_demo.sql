-- Données de démonstration complémentaires : un laboratoire SIA déjà en activité.
-- À lancer UNE fois, après data.sql (le fichier s'ajoute aux données existantes et n'efface rien) :
--   mysql -u root -p --default-character-set=utf8mb4 edoctorat < database/data_demo.sql
-- Les CV des candidats sont dans database/demo-uploads : copier son contenu dans backend/uploads.
--
-- Professeurs ajoutés : Pr. Abdelali Ibriz et Pr. Benslimane (emails, téléphones, CIN et sujets de démonstration).
-- Candidats ajoutés : personnes fictives (mot de passe = adresse email).
--
-- État de chaque commission, pour essayer toutes les fonctions :
--   101  terminée, résultats validés et publiés, un doctorant inscrit et un dossier en attente
--   102  décisions prises par la commission, à valider par le directeur du laboratoire
--   103  entretiens passés, notes et décisions à compléter par les professeurs
--   104  à venir : candidats à sélectionner et à convoquer
--   105  à venir : convocations déjà envoyées
--   Sujet 107 : quatre candidatures, commission à créer par le directeur ; sujets 104, 108 et 111 : non publiés
SET NAMES utf8mb4;
START TRANSACTION;

-- Les périodes couvrent les commissions, les résultats et les inscriptions déjà enregistrés
UPDATE directeur_pole_calendrier SET dateDebut = '2026-11-16', dateFin = '2027-01-31' WHERE id = 1;
UPDATE directeur_pole_calendrier SET dateDebut = '2026-11-23', dateFin = '2027-01-31' WHERE id = 2;
UPDATE directeur_pole_calendrier SET dateDebut = '2026-12-14', dateFin = '2027-02-28' WHERE id = 3;
UPDATE directeur_pole_calendrier SET dateDebut = '2026-12-19', dateFin = '2027-03-10' WHERE id = 4;
UPDATE directeur_pole_calendrier SET dateDebut = '2026-12-21', dateFin = '2027-04-15' WHERE id = 5;

-- Convocations de décembre : envoyées une semaine avant l'entretien, pas le matin même
UPDATE professeur_selection SET notification_date = '2026-12-08 09:00:00' WHERE commission_id IN (1, 2, 3) AND notification_date IS NOT NULL;
UPDATE candidat_notification SET dateEnvoi = '2026-12-08 09:00:00' WHERE commission_id IN (1, 2, 3) AND type = 'CONVOCATION_ENTRETIEN';

-- Spécialités absentes d'une base créée avant la page « Mon profil »
UPDATE professeur_professeur SET specialite = 'Intelligence artificielle' WHERE id IN (2, 3, 5, 14) AND specialite IS NULL;
UPDATE professeur_professeur SET specialite = 'Informatique' WHERE id IN (1, 4, 6) AND specialite IS NULL;
UPDATE professeur_professeur SET specialite = 'Génie mécanique' WHERE id IN (7, 8) AND specialite IS NULL;
UPDATE professeur_professeur SET specialite = 'Chimie organique' WHERE id IN (9, 10) AND specialite IS NULL;
UPDATE professeur_professeur SET specialite = 'Épidémiologie' WHERE id = 11 AND specialite IS NULL;

INSERT INTO auth_user (id, password, last_login, is_superuser, username, first_name, last_name, email, is_staff, is_active, date_joined) VALUES
    (101, '!', NULL, 0, 'a.ibriz@example.com', 'Abdelali', 'Ibriz', 'a.ibriz@example.com', 1, 1, '2026-11-16 09:00:00'),
    (102, '!', NULL, 0, 'benslimane@example.com', 'Pr.', 'Benslimane', 'benslimane@example.com', 1, 1, '2026-11-16 09:00:00'),
    (111, '$2a$10$t2/8r6DStEmpmk/bf6PnYu4wTQE.fac7r5e2B4x29CRCmy3fPYove', NULL, 0, 'candidat13@example.com', 'Nour', 'Belkadi', 'candidat13@example.com', 0, 1, '2026-11-24 10:00:00'),
    (112, '$2a$10$/hMdbM83tcAtG5uwBf/5nusrIHUTGf2r4J2db.XWEo4UropdVgb/y', NULL, 0, 'candidat14@example.com', 'Hamza', 'Rifi', 'candidat14@example.com', 0, 1, '2026-11-24 10:00:00'),
    (113, '$2a$10$KL1gJb4G3AjByOr6aRyIh.MnV033I/ygZnpsXN9ny4MtTK51pdGEu', NULL, 0, 'candidat15@example.com', 'Kawtar', 'Sebti', 'candidat15@example.com', 0, 1, '2026-11-24 10:00:00'),
    (114, '$2a$10$jF5uWNcKH/Z5RCRYvN/FUuslywwsjdT.F1rROySvfnWqplZMmph12', NULL, 0, 'candidat16@example.com', 'Soufiane', 'Daoudi', 'candidat16@example.com', 0, 1, '2026-11-24 10:00:00'),
    (115, '$2a$10$GJedK.Vt7X63.SBE5cIhVeeG5cDtKb74luc2/SZZ1s6KTnagLxM/.', NULL, 0, 'candidat17@example.com', 'Meriem', 'Zerouali', 'candidat17@example.com', 0, 1, '2026-11-24 10:00:00'),
    (116, '$2a$10$kS.BxUevQtUVGPvCL/Ec.emKvuMXNvF8dSc9T1LvvGeDTfz92exvK', NULL, 0, 'candidat18@example.com', 'Adil', 'Mansouri', 'candidat18@example.com', 0, 1, '2026-11-24 10:00:00'),
    (117, '$2a$10$nV1RKwHJFTm64hLh6OX6weLuo.ouFing7Dh/YDlHhQk/2p1B1Z4l2', NULL, 0, 'candidat19@example.com', 'Oumaima', 'Tahri', 'candidat19@example.com', 0, 1, '2026-11-24 10:00:00'),
    (118, '$2a$10$FUr8VLRppxMhTXQQ5Ku5OerrmUTDz.CuTRcIKjZnyoOAa7bQSYihe', NULL, 0, 'candidat20@example.com', 'Ilyas', 'Bennouna', 'candidat20@example.com', 0, 1, '2026-11-24 10:00:00'),
    (119, '$2a$10$Y4CqJR5vV8v5W4G9d3SGGeXSWo4cFm.1b6GSNj.a/A1LmOSTElKem', NULL, 0, 'candidat21@example.com', 'Fatine', 'Cherkaoui', 'candidat21@example.com', 0, 1, '2026-11-24 10:00:00'),
    (120, '$2a$10$ETJ32DKr8rJpcY.TBzz6pOmGKN/X78wlppCUl/Z.My3xs7cbx9Tk.', NULL, 0, 'candidat22@example.com', 'Reda', 'Lahrichi', 'candidat22@example.com', 0, 1, '2026-11-24 10:00:00'),
    (121, '$2a$10$/.8FZgaXWuINVnjpr3FoHuneOw4Zp5CRwH8lQS8Z1mYEhCI0Urf7.', NULL, 0, 'candidat23@example.com', 'Zineb', 'Azzouzi', 'candidat23@example.com', 0, 1, '2026-11-24 10:00:00'),
    (122, '$2a$10$r5G1qKUIRLSHoqKWMGZouuXQe/IkJSlm5kzlxgMBtmfhApFicriJO', NULL, 0, 'candidat24@example.com', 'Marouane', 'Filali', 'candidat24@example.com', 0, 1, '2026-11-24 10:00:00'),
    (123, '$2a$10$98lsOOJzpM8vAfFof7ju.u1uvsI5Q7ekshs6U5aFUs0PzcELyfWJi', NULL, 0, 'candidat25@example.com', 'Hajar', 'Ouali', 'candidat25@example.com', 0, 1, '2026-11-24 10:00:00'),
    (124, '$2a$10$8kTu3DiVaYOueorUdZraSO.NDwExOBkc.1M7vwptCDnAPVwIpJ//K', NULL, 0, 'candidat26@example.com', 'Othmane', 'Kadiri', 'candidat26@example.com', 0, 1, '2026-11-24 10:00:00'),
    (125, '$2a$10$z1Y.EKhpfF2ldnfA4Z5Vre07lDAOdRNn9qeVaQWY20YVoCW9w8Rs.', NULL, 0, 'candidat27@example.com', 'Asmae', 'Guessous', 'candidat27@example.com', 0, 1, '2026-11-24 10:00:00'),
    (126, '$2a$10$1LMa5jplVBNgl40rTdSnjuuMsPO9WAZ9acJTL.YzulaZfmKSkyw1a', NULL, 0, 'candidat28@example.com', 'Bilal', 'Hajji', 'candidat28@example.com', 0, 1, '2026-11-24 10:00:00'),
    (127, '$2a$10$g2P2OeBjCVVR0Wq9TUW8DOqiOBUqcIPeCsKQZS5MSxxbV0mXI2qvq', NULL, 0, 'candidat29@example.com', 'Khadija', 'Moussaoui', 'candidat29@example.com', 0, 1, '2026-11-24 10:00:00'),
    (128, '$2a$10$21Tm87x/BE2UujKU1pv0ZucHfnRORgucPS8CIXobq0ivCYT3p40JW', NULL, 0, 'candidat30@example.com', 'Yahya', 'Amrani Joutey', 'candidat30@example.com', 0, 1, '2026-11-24 10:00:00');

INSERT INTO auth_user_groups (user_id, group_id) VALUES
    (101, 2),
    (102, 2),
    (111, 1),
    (112, 1),
    (113, 1),
    (114, 1),
    (115, 1),
    (116, 1),
    (117, 1),
    (118, 1),
    (119, 1),
    (120, 1),
    (121, 1),
    (122, 1),
    (123, 1),
    (124, 1),
    (125, 1),
    (126, 1),
    (127, 1),
    (128, 1);

INSERT INTO professeur_professeur (id, cin, telProfesseur, pathPhoto, grade, specialite, numSOM, nombreEncadrer, nombreProposer, etablissement_id, labo_id, user_id) VALUES
    (101, 'C100101', '0600000101', NULL, 'PES', 'Informatique', 'SOM101', 5, 5, 'FSTF', 1, 101),
    (102, 'C100102', '0600000102', NULL, 'PES', 'Informatique', 'SOM102', 5, 5, 'FSTF', 1, 102);

INSERT INTO professeur_sujet (id, titre, description, publier, coDirecteur_id, formationDoctorale_id, professeur_id) VALUES
    (101, 'Adaptation des parcours d''apprentissage en ligne par analyse des traces d''apprenants', 'Exploiter les traces laissées sur une plateforme pédagogique pour proposer à chaque étudiant un parcours adapté à son niveau et à son rythme.', 1, 3, 1, 101),
    (102, 'Génération automatique d''exercices et de rétroactions par grands modèles de langue', 'Produire des exercices de programmation et des corrections commentées, puis évaluer leur qualité avec des enseignants.', 1, NULL, 1, 101),
    (103, 'Architectures microservices sécurisées pour les systèmes d''information universitaires', 'Concevoir et évaluer une architecture à base de microservices, avec authentification unique et contrôle d''accès par rôles.', 1, 102, 1, 101),
    (104, 'Prédiction du décrochage universitaire par apprentissage automatique', 'Repérer tôt les étudiants en difficulté à partir des données de scolarité, dans le respect de la vie privée.', 0, NULL, 1, 101),
    (105, 'Reconnaissance de l''écriture manuscrite arabe par réseaux de neurones', 'Transcrire des documents manuscrits arabes anciens et contemporains, avec peu de données annotées.', 1, 3, 1, 102),
    (106, 'Intégration sémantique de données hétérogènes pour la ville intelligente', 'Relier les données de transport, d''énergie et de services urbains à l''aide d''ontologies.', 1, 101, 1, 102),
    (107, 'Analyse d''images satellitaires pour le suivi des ressources en eau', 'Suivre l''évolution des retenues d''eau et des périmètres irrigués du bassin du Sebou.', 1, NULL, 1, 102),
    (108, 'Certification numérique des diplômes par registre distribué', 'Garantir l''authenticité des diplômes et simplifier leur vérification par les employeurs.', 0, NULL, 1, 102),
    (109, 'Détection précoce de la rétinopathie diabétique à partir d''images de fond d''œil', 'Aider au dépistage à l''aide de réseaux de neurones entraînés sur des images de qualité variable.', 1, 102, 1, 3),
    (110, 'Résumé automatique de documents administratifs en arabe et en français', 'Produire des résumés fidèles de textes administratifs bilingues et mesurer leur exactitude.', 1, 101, 1, 3),
    (111, 'Explicabilité des modèles d''apprentissage profond en imagerie médicale', 'Rendre compréhensibles par le médecin les décisions des modèles d''aide au diagnostic.', 0, NULL, 1, 3),
    (112, 'Assistants conversationnels en darija pour les services universitaires', 'Répondre aux questions des étudiants en darija, en arabe et en français.', 1, 102, 1, 14);

INSERT INTO candidat_candidat (id, cne, cin, nomCandidatAr, prenomCandidatAr, adresse, adresseAr, sexe, villeDeNaissance, villeDeNaissanceAr, ville, dateDeNaissance, typeDeHandiCape, academie, telCandidat, pathCv, pathPhoto, etatDossier, situation_familiale, pays_id, user_id, fonctionaire) VALUES
    (101, 'R130000013', 'CD100013', 'بلقاضي', 'نور', '18 avenue des FAR, Fès', 'شارع الجيش الملكي 18، فاس', 'F', 'Fès', 'فاس', 'Fès', '1999-02-14', NULL, 'Fès-Meknès', '0614141413', 'cv/demo-candidat13.pdf', NULL, 1, 'Célibataire', 1, 111, 0),
    (102, 'R130000014', 'CD100014', 'الريفي', 'حمزة', '7 rue Al Amir Moulay Abdellah, Al Hoceima', 'زنقة الأمير مولاي عبد الله 7، الحسيمة', 'M', 'Al Hoceima', 'الحسيمة', 'Al Hoceima', '1998-06-03', NULL, 'Tanger-Tétouan-Al Hoceïma', '0614141414', 'cv/demo-candidat14.pdf', NULL, 1, 'Célibataire', 1, 112, 0),
    (103, 'R130000015', 'CD100015', 'السبتي', 'كوثر', '25 rue de la Liberté, Fès', 'زنقة الحرية 25، فاس', 'F', 'Fès', 'فاس', 'Fès', '1999-10-21', NULL, 'Fès-Meknès', '0614141415', 'cv/demo-candidat15.pdf', NULL, 1, 'Célibataire', 1, 113, 0),
    (104, 'R130000016', 'CD100016', 'الداودي', 'سفيان', '11 bd Mohammed V, Khénifra', 'شارع محمد الخامس 11، خنيفرة', 'M', 'Khénifra', 'خنيفرة', 'Khénifra', '1997-12-05', NULL, 'Béni Mellal-Khénifra', '0614141416', 'cv/demo-candidat16.pdf', NULL, 1, 'Marié', 1, 114, 1),
    (105, 'R130000017', 'CD100017', 'الزروالي', 'مريم', '4 rue Ibn Sina, Taza', 'زنقة ابن سينا 4، تازة', 'F', 'Taza', 'تازة', 'Taza', '1998-08-17', NULL, 'Fès-Meknès', '0614141417', 'cv/demo-candidat17.pdf', NULL, 1, 'Célibataire', 1, 115, 0),
    (106, 'R130000018', 'CD100018', 'المنصوري', 'عادل', '33 rue Antsirabé, Meknès', 'زنقة أنتسيرابي 33، مكناس', 'M', 'Meknès', 'مكناس', 'Meknès', '1996-04-28', NULL, 'Fès-Meknès', '0614141418', 'cv/demo-candidat18.pdf', NULL, 1, 'Marié', 1, 116, 1),
    (107, 'R130000019', 'CD100019', 'الطاهري', 'أميمة', '9 rue Abou Bakr, Fès', 'زنقة أبو بكر 9، فاس', 'F', 'Fès', 'فاس', 'Fès', '1999-07-09', NULL, 'Fès-Meknès', '0614141419', 'cv/demo-candidat19.pdf', NULL, 1, 'Célibataire', 1, 117, 0),
    (108, 'R130000020', 'CD100020', 'بنونة', 'إلياس', '52 avenue Al Massira, Tétouan', 'شارع المسيرة 52، تطوان', 'M', 'Tétouan', 'تطوان', 'Tétouan', '1998-11-30', NULL, 'Tanger-Tétouan-Al Hoceïma', '0614141420', 'cv/demo-candidat20.pdf', NULL, 1, 'Célibataire', 1, 118, 0),
    (109, 'R130000021', 'CD100021', 'الشرقاوي', 'فاتن', '16 rue Al Qods, Khouribga', 'زنقة القدس 16، خريبكة', 'F', 'Khouribga', 'خريبكة', 'Khouribga', '1997-03-12', NULL, 'Béni Mellal-Khénifra', '0614141421', 'cv/demo-candidat21.pdf', NULL, 1, 'Mariée', 1, 119, 0),
    (110, 'R130000022', 'CD100022', 'الحريشي', 'رضا', '2 avenue Allal Ben Abdellah, Fès', 'شارع علال بن عبد الله 2، فاس', 'M', 'Fès', 'فاس', 'Fès', '1998-05-26', NULL, 'Fès-Meknès', '0614141422', 'cv/demo-candidat22.pdf', NULL, 1, 'Célibataire', 1, 120, 0),
    (111, 'R130000023', 'CD100023', 'العزوزي', 'زينب', '21 bd Zerktouni, Oujda', 'شارع الزرقطوني 21، وجدة', 'F', 'Oujda', 'وجدة', 'Oujda', '1996-09-08', NULL, 'Oriental', '0614141423', 'cv/demo-candidat23.pdf', NULL, 1, 'Mariée', 1, 121, 1),
    (112, 'R130000024', 'CD100024', 'الفيلالي', 'مروان', '40 avenue Moulay Ali Cherif, Errachidia', 'شارع مولاي علي الشريف 40، الرشيدية', 'M', 'Errachidia', 'الرشيدية', 'Errachidia', '1998-01-15', NULL, 'Drâa-Tafilalet', '0614141424', 'cv/demo-candidat24.pdf', NULL, 1, 'Célibataire', 1, 122, 0),
    (113, 'R130000025', 'CD100025', 'الوالي', 'هاجر', '13 rue de la Cascade, Sefrou', 'زنقة الشلال 13، صفرو', 'F', 'Sefrou', 'صفرو', 'Sefrou', '1999-12-02', NULL, 'Fès-Meknès', '0614141425', 'cv/demo-candidat25.pdf', NULL, 1, 'Célibataire', 1, 123, 0),
    (114, 'R130000026', 'CD100026', 'القادري', 'عثمان', '60 avenue de France, Rabat', 'شارع فرنسا 60، الرباط', 'M', 'Rabat', 'الرباط', 'Rabat', '1997-06-19', NULL, 'Rabat-Salé-Kénitra', '0614141426', 'cv/demo-candidat26.pdf', NULL, 1, 'Célibataire', 1, 124, 0),
    (115, 'R130000027', 'CD100027', 'جسوس', 'أسماء', '5 rue Ibn Rochd, Fès', 'زنقة ابن رشد 5، فاس', 'F', 'Fès', 'فاس', 'Fès', '1998-10-10', NULL, 'Fès-Meknès', '0614141427', 'cv/demo-candidat27.pdf', NULL, 1, 'Célibataire', 1, 125, 0),
    (116, 'R130000028', 'CD100028', 'الحجي', 'بلال', '8 rue Al Wahda, Taounate', 'زنقة الوحدة 8، تاونات', 'M', 'Taounate', 'تاونات', 'Taounate', '1999-03-23', NULL, 'Fès-Meknès', '0614141428', 'cv/demo-candidat28.pdf', NULL, 1, 'Célibataire', 1, 126, 0),
    (117, 'R130000029', 'CD100029', 'الموساوي', 'خديجة', '19 rue Dar Smen, Meknès', 'زنقة دار السمن 19، مكناس', 'F', 'Meknès', 'مكناس', 'Meknès', '1996-11-11', NULL, 'Fès-Meknès', '0614141429', 'cv/demo-candidat29.pdf', NULL, 1, 'Mariée', 1, 127, 1),
    (118, 'R130000030', 'CD100030', 'العمراني الجوطي', 'يحيى', '27 route de Sefrou, Fès', 'طريق صفرو 27، فاس', 'M', 'Fès', 'فاس', 'Fès', '1998-07-07', NULL, 'Fès-Meknès', '0614141430', 'cv/demo-candidat30.pdf', NULL, 1, 'Célibataire', 1, 128, 0);

INSERT INTO candidat_diplome (id, intitule, type, dateCommission, mention, pays, etablissement, specialite, ville, province, moyen_generale, candidat_id) VALUES
    (101, 'Baccalauréat Sciences Maths A', 'BAC', '2017-07-01', 'Bien', 'Maroc', 'Lycée de Fès', 'Sciences Maths A', 'Fès', 'Fès-Meknès', 15.8, 101),
    (102, 'Licence Informatique', 'LICENCE', '2020-07-15', 'Bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Informatique', 'Fès', 'Fès-Meknès', 15.2, 101),
    (103, 'Master Intelligence Artificielle et Sciences de Données', 'MASTER', '2022-07-20', 'Tres bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Intelligence Artificielle et Sciences de Données', 'Fès', 'Fès-Meknès', 16.4, 101),
    (104, 'Baccalauréat Sciences Maths A', 'BAC', '2016-07-01', 'Assez bien', 'Maroc', 'Lycée de Al Hoceima', 'Sciences Maths A', 'Al Hoceima', 'Tanger-Tétouan-Al Hoceïma', 13.6, 102),
    (105, 'Licence Informatique', 'LICENCE', '2019-07-15', 'Assez bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Informatique', 'Fès', 'Fès-Meknès', 13.0, 102),
    (106, 'Master Génie Logiciel', 'MASTER', '2021-07-20', 'Bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Génie Logiciel', 'Fès', 'Fès-Meknès', 14.2, 102),
    (107, 'Baccalauréat Sciences Physiques et Chimiques', 'BAC', '2017-07-01', 'Passable', 'Maroc', 'Lycée de Fès', 'Sciences Physiques et Chimiques', 'Fès', 'Fès-Meknès', 11.7, 103),
    (108, 'Licence Mathématiques et Informatique', 'LICENCE', '2020-07-15', 'Passable', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Mathématiques et Informatique', 'Fès', 'Fès-Meknès', 11.1, 103),
    (109, 'Master Systèmes d''Information', 'MASTER', '2022-07-20', 'Assez bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Systèmes d''Information', 'Fès', 'Fès-Meknès', 12.3, 103),
    (110, 'Baccalauréat Sciences Maths B', 'BAC', '2015-07-01', 'Assez bien', 'Maroc', 'Lycée de Khénifra', 'Sciences Maths B', 'Khénifra', 'Béni Mellal-Khénifra', 13.0, 104),
    (111, 'Licence Informatique', 'LICENCE', '2018-07-15', 'Assez bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Informatique', 'Fès', 'Fès-Meknès', 12.4, 104),
    (112, 'Master Technologies Éducatives', 'MASTER', '2020-07-20', 'Assez bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Technologies Éducatives', 'Fès', 'Fès-Meknès', 13.6, 104),
    (113, 'Baccalauréat Sciences Maths A', 'BAC', '2016-07-01', 'Bien', 'Maroc', 'Lycée de Taza', 'Sciences Maths A', 'Taza', 'Fès-Meknès', 15.5, 105),
    (114, 'Licence Informatique', 'LICENCE', '2019-07-15', 'Bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Informatique', 'Fès', 'Fès-Meknès', 14.9, 105),
    (115, 'Cycle Ingénieur Génie Informatique', 'CI', '2022-07-20', 'Tres bien', 'Maroc', 'École Nationale des Sciences Appliquées de Fès', 'Génie Informatique', 'Fès', 'Fès-Meknès', 16.1, 105),
    (116, 'Baccalauréat Sciences et Technologies Electriques', 'BAC', '2014-07-01', 'Assez bien', 'Maroc', 'Lycée de Meknès', 'Sciences et Technologies Electriques', 'Meknès', 'Fès-Meknès', 12.2, 106),
    (117, 'Licence Réseaux et Systèmes', 'LICENCE', '2017-07-15', 'Passable', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Réseaux et Systèmes', 'Fès', 'Fès-Meknès', 11.6, 106),
    (118, 'Master Réseaux et Sécurité', 'MASTER', '2019-07-20', 'Assez bien', 'Maroc', 'École Nationale des Sciences Appliquées de Fès', 'Réseaux et Sécurité', 'Fès', 'Fès-Meknès', 12.8, 106),
    (119, 'Baccalauréat Sciences Maths A', 'BAC', '2017-07-01', 'Tres bien', 'Maroc', 'Lycée de Fès', 'Sciences Maths A', 'Fès', 'Fès-Meknès', 16.1, 107),
    (120, 'Licence Informatique', 'LICENCE', '2020-07-15', 'Bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Informatique', 'Fès', 'Fès-Meknès', 15.5, 107),
    (121, 'Master Vision par Ordinateur et Traitement d''Images', 'MASTER', '2022-07-20', 'Tres bien', 'Maroc', 'Faculté des Sciences et Techniques de Fès', 'Vision par Ordinateur et Traitement d''Images', 'Fès', 'Fès-Meknès', 16.7, 107),
    (122, 'Baccalauréat Sciences Physiques et Chimiques', 'BAC', '2016-07-01', 'Assez bien', 'Maroc', 'Lycée de Tétouan', 'Sciences Physiques et Chimiques', 'Tétouan', 'Tanger-Tétouan-Al Hoceïma', 13.9, 108),
    (123, 'Licence Mathématiques et Informatique', 'LICENCE', '2019-07-15', 'Assez bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Mathématiques et Informatique', 'Fès', 'Fès-Meknès', 13.3, 108),
    (124, 'Master Informatique Décisionnelle', 'MASTER', '2021-07-20', 'Bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Informatique Décisionnelle', 'Fès', 'Fès-Meknès', 14.5, 108),
    (125, 'Baccalauréat Sciences Maths B', 'BAC', '2015-07-01', 'Assez bien', 'Maroc', 'Lycée de Khouribga', 'Sciences Maths B', 'Khouribga', 'Béni Mellal-Khénifra', 12.6, 109),
    (126, 'Licence Informatique', 'LICENCE', '2018-07-15', 'Assez bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Informatique', 'Fès', 'Fès-Meknès', 12.0, 109),
    (127, 'Master Big Data et Aide à la Décision', 'MASTER', '2020-07-20', 'Assez bien', 'Maroc', 'École Nationale des Sciences Appliquées de Fès', 'Big Data et Aide à la Décision', 'Fès', 'Fès-Meknès', 13.2, 109),
    (128, 'Baccalauréat Sciences Maths A', 'BAC', '2016-07-01', 'Bien', 'Maroc', 'Lycée de Fès', 'Sciences Maths A', 'Fès', 'Fès-Meknès', 15.4, 110),
    (129, 'Licence Informatique', 'LICENCE', '2019-07-15', 'Bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Informatique', 'Fès', 'Fès-Meknès', 14.8, 110),
    (130, 'Cycle Ingénieur Science des Données', 'CI', '2022-07-20', 'Tres bien', 'Maroc', 'École Nationale des Sciences Appliquées de Fès', 'Science des Données', 'Fès', 'Fès-Meknès', 16.0, 110),
    (131, 'Baccalauréat Sciences Physiques et Chimiques', 'BAC', '2014-07-01', 'Assez bien', 'Maroc', 'Lycée de Oujda', 'Sciences Physiques et Chimiques', 'Oujda', 'Oriental', 12.8, 111),
    (132, 'Licence Informatique', 'LICENCE', '2017-07-15', 'Assez bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Informatique', 'Fès', 'Fès-Meknès', 12.2, 111),
    (133, 'Master Ingénierie des Systèmes d''Information', 'MASTER', '2019-07-20', 'Assez bien', 'Maroc', 'Faculté des Sciences et Techniques de Fès', 'Ingénierie des Systèmes d''Information', 'Fès', 'Fès-Meknès', 13.4, 111),
    (134, 'Baccalauréat Sciences Maths A', 'BAC', '2016-07-01', 'Bien', 'Maroc', 'Lycée de Errachidia', 'Sciences Maths A', 'Errachidia', 'Drâa-Tafilalet', 15.0, 112),
    (135, 'Licence Mathématiques et Informatique', 'LICENCE', '2019-07-15', 'Bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Mathématiques et Informatique', 'Fès', 'Fès-Meknès', 14.4, 112),
    (136, 'Master Intelligence Artificielle et Sciences de Données', 'MASTER', '2021-07-20', 'Bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Intelligence Artificielle et Sciences de Données', 'Fès', 'Fès-Meknès', 15.6, 112),
    (137, 'Baccalauréat Sciences de la Vie et de la Terre', 'BAC', '2017-07-01', 'Bien', 'Maroc', 'Lycée de Sefrou', 'Sciences de la Vie et de la Terre', 'Sefrou', 'Fès-Meknès', 14.3, 113),
    (138, 'Licence Informatique', 'LICENCE', '2020-07-15', 'Assez bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Informatique', 'Fès', 'Fès-Meknès', 13.7, 113),
    (139, 'Master Informatique Médicale', 'MASTER', '2022-07-20', 'Bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Informatique Médicale', 'Fès', 'Fès-Meknès', 14.9, 113),
    (140, 'Baccalauréat Sciences Physiques et Chimiques', 'BAC', '2015-07-01', 'Assez bien', 'Maroc', 'Lycée de Rabat', 'Sciences Physiques et Chimiques', 'Rabat', 'Rabat-Salé-Kénitra', 13.3, 114),
    (141, 'Licence Génie Électrique', 'LICENCE', '2018-07-15', 'Assez bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Génie Électrique', 'Fès', 'Fès-Meknès', 12.7, 114),
    (142, 'Cycle Ingénieur Systèmes Embarqués', 'CI', '2021-07-20', 'Assez bien', 'Maroc', 'École Nationale des Sciences Appliquées de Fès', 'Systèmes Embarqués', 'Fès', 'Fès-Meknès', 13.9, 114),
    (143, 'Baccalauréat Sciences Physiques et Chimiques', 'BAC', '2016-07-01', 'Bien', 'Maroc', 'Lycée de Fès', 'Sciences Physiques et Chimiques', 'Fès', 'Fès-Meknès', 15.2, 115),
    (144, 'Licence Informatique', 'LICENCE', '2019-07-15', 'Bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Informatique', 'Fès', 'Fès-Meknès', 14.6, 115),
    (145, 'Master Traitement Automatique des Langues', 'MASTER', '2021-07-20', 'Bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Traitement Automatique des Langues', 'Fès', 'Fès-Meknès', 15.8, 115),
    (146, 'Baccalauréat Sciences Maths B', 'BAC', '2017-07-01', 'Assez bien', 'Maroc', 'Lycée de Taounate', 'Sciences Maths B', 'Taounate', 'Fès-Meknès', 13.8, 116),
    (147, 'Licence Informatique', 'LICENCE', '2020-07-15', 'Assez bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Informatique', 'Fès', 'Fès-Meknès', 13.2, 116),
    (148, 'Master Traitement Automatique des Langues', 'MASTER', '2022-07-20', 'Bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Traitement Automatique des Langues', 'Fès', 'Fès-Meknès', 14.4, 116),
    (149, 'Baccalauréat Sciences Physiques et Chimiques', 'BAC', '2014-07-01', 'Assez bien', 'Maroc', 'Lycée de Meknès', 'Sciences Physiques et Chimiques', 'Meknès', 'Fès-Meknès', 13.4, 117),
    (150, 'Licence Mathématiques et Informatique', 'LICENCE', '2017-07-15', 'Assez bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Mathématiques et Informatique', 'Fès', 'Fès-Meknès', 12.8, 117),
    (151, 'Master Génie Logiciel', 'MASTER', '2019-07-20', 'Bien', 'Maroc', 'Faculté des Sciences et Techniques de Fès', 'Génie Logiciel', 'Fès', 'Fès-Meknès', 14.0, 117),
    (152, 'Baccalauréat Sciences Maths A', 'BAC', '2016-07-01', 'Bien', 'Maroc', 'Lycée de Fès', 'Sciences Maths A', 'Fès', 'Fès-Meknès', 14.5, 118),
    (153, 'Licence Informatique', 'LICENCE', '2019-07-15', 'Assez bien', 'Maroc', 'Faculté des Sciences Dhar El Mehraz', 'Informatique', 'Fès', 'Fès-Meknès', 13.9, 118),
    (154, 'Master Sciences des Données Géospatiales', 'MASTER', '2021-07-20', 'Bien', 'Maroc', 'Faculté des Sciences et Techniques de Fès', 'Sciences des Données Géospatiales', 'Fès', 'Fès-Meknès', 15.1, 118);

-- Candidatures (3 sujets maximum par candidat)
INSERT INTO candidat_postuler (id, pathFile, candidat_id, sujet_id) VALUES
    (101, NULL, 101, 101),
    (102, NULL, 102, 101),
    (103, NULL, 103, 101),
    (104, NULL, 104, 101),
    (105, NULL, 105, 103),
    (106, NULL, 102, 103),
    (107, NULL, 106, 103),
    (108, NULL, 107, 105),
    (109, NULL, 108, 105),
    (110, NULL, 109, 105),
    (111, NULL, 110, 106),
    (112, NULL, 107, 106),
    (113, NULL, 111, 106),
    (114, NULL, 112, 109),
    (115, NULL, 113, 109),
    (116, NULL, 114, 109),
    (117, NULL, 108, 109),
    (118, NULL, 115, 110),
    (119, NULL, 116, 110),
    (120, NULL, 112, 110),
    (121, NULL, 116, 102),
    (122, NULL, 117, 102),
    (123, NULL, 103, 102),
    (124, NULL, 106, 102),
    (125, NULL, 113, 112),
    (126, NULL, 117, 112),
    (127, NULL, 115, 112),
    (128, NULL, 118, 107),
    (129, NULL, 114, 107),
    (130, NULL, 104, 107),
    (131, NULL, 109, 107);

INSERT INTO professeur_commission (id, dateCommission, lieu, heure, labo_id) VALUES
    (101, '2026-12-21', 'Salle de réunion du laboratoire SIA, FST Fès', '09:00:00', 1),
    (102, '2026-12-23', 'Salle de réunion du laboratoire SIA, FST Fès', '14:00:00', 1),
    (103, '2026-12-29', 'Salle des conseils, FST Fès', '09:30:00', 1),
    (104, '2027-01-12', 'Amphi A, FST Fès', '10:00:00', 1),
    (105, '2027-01-19', 'Salle de réunion du laboratoire SIA, FST Fès', '14:30:00', 1);

INSERT INTO professeur_commission_professeurs (commission_id, professeur_id) VALUES
    (101, 101),
    (101, 102),
    (101, 3),
    (102, 102),
    (102, 3),
    (102, 101),
    (103, 3),
    (103, 102),
    (103, 2),
    (104, 3),
    (104, 101),
    (104, 2),
    (105, 14),
    (105, 102),
    (105, 1);

INSERT INTO professeur_examiner (id, decision, noteDossier, noteEcrite, noteEntretien, langueDossier, langueEntretien, publier, commission_id, sujet_id, candidat_id, valider) VALUES
    (101, 'LP', 16.5, 16, 17, 'Français', 'Français', 1, 101, 101, 101, 1),
    (102, 'LA', 14, 13, 14, 'Français', 'Français', 1, 101, 101, 102, 1),
    (103, 'REJETE', 9.5, NULL, NULL, 'Français', NULL, 0, 101, 101, 103, 1),
    (104, 'ABSENT', 13, NULL, NULL, 'Français', NULL, 0, 101, 101, 104, 1),
    (105, 'LP', 16, 15, 17, 'Français', 'Anglais', 1, 101, 103, 105, 1),
    (106, 'LA', 14.5, 13, 13, 'Français', 'Français', 1, 101, 103, 102, 1),
    (107, 'AUCUN', 12, 9, 10, 'Français', 'Français', 0, 101, 103, 106, 1),
    (108, 'LP', 17, 16, 17, 'Français', 'Arabe', 0, 102, 105, 107, 0),
    (109, 'LA', 14.5, 14, 13, 'Français', 'Français', 0, 102, 105, 108, 0),
    (110, 'AUCUN', 12.5, 10, 9, 'Français', 'Français', 0, 102, 105, 109, 0),
    (111, 'LP', 16, 15, 16, 'Français', 'Français', 0, 102, 106, 110, 0),
    (112, 'LA', 15.5, 14, 14, 'Français', 'Français', 0, 102, 106, 107, 0),
    (113, 'ABSENT', 13, NULL, NULL, 'Français', NULL, 0, 102, 106, 111, 0),
    (114, NULL, 15.5, 14, 16, 'Français', 'Français', 0, 103, 109, 112, 0),
    (115, NULL, NULL, NULL, NULL, NULL, NULL, 0, 103, 109, 113, 0),
    (116, NULL, 14, NULL, NULL, 'Français', NULL, 0, 103, 109, 114, 0),
    (117, NULL, NULL, NULL, NULL, NULL, NULL, 0, 103, 109, 108, 0),
    (118, NULL, NULL, NULL, NULL, NULL, NULL, 0, 104, 110, 115, 0),
    (119, NULL, NULL, NULL, NULL, NULL, NULL, 0, 104, 110, 116, 0),
    (120, NULL, NULL, NULL, NULL, NULL, NULL, 0, 104, 110, 112, 0),
    (121, NULL, NULL, NULL, NULL, NULL, NULL, 0, 104, 102, 116, 0),
    (122, NULL, NULL, NULL, NULL, NULL, NULL, 0, 104, 102, 117, 0),
    (123, NULL, NULL, NULL, NULL, NULL, NULL, 0, 104, 102, 103, 0),
    (124, NULL, NULL, NULL, NULL, NULL, NULL, 0, 104, 102, 106, 0),
    (125, NULL, NULL, NULL, NULL, NULL, NULL, 0, 105, 112, 113, 0),
    (126, NULL, NULL, NULL, NULL, NULL, NULL, 0, 105, 112, 117, 0),
    (127, NULL, NULL, NULL, NULL, NULL, NULL, 0, 105, 112, 115, 0);

INSERT INTO professeur_selection (commission_id, sujet_id, candidat_id, selected, verrouillee, notification_envoyee, notification_date, notification_etat) VALUES
    (101, 101, 101, 1, 1, 1, '2026-12-14 09:00:00', 'CREEE'),
    (101, 101, 102, 1, 1, 1, '2026-12-14 09:00:00', 'CREEE'),
    (101, 101, 103, 0, 1, 0, NULL, NULL),
    (101, 101, 104, 1, 1, 1, '2026-12-14 09:00:00', 'CREEE'),
    (101, 103, 105, 1, 1, 1, '2026-12-14 09:00:00', 'CREEE'),
    (101, 103, 102, 1, 1, 1, '2026-12-14 09:00:00', 'CREEE'),
    (101, 103, 106, 1, 1, 1, '2026-12-14 09:00:00', 'CREEE'),
    (102, 105, 107, 1, 1, 1, '2026-12-16 09:00:00', 'CREEE'),
    (102, 105, 108, 1, 1, 1, '2026-12-16 09:00:00', 'CREEE'),
    (102, 105, 109, 1, 1, 1, '2026-12-16 09:00:00', 'CREEE'),
    (102, 106, 110, 1, 1, 1, '2026-12-16 09:00:00', 'CREEE'),
    (102, 106, 107, 1, 1, 1, '2026-12-16 09:00:00', 'CREEE'),
    (102, 106, 111, 1, 1, 1, '2026-12-16 09:00:00', 'CREEE'),
    (103, 109, 112, 1, 1, 1, '2026-12-22 09:00:00', 'CREEE'),
    (103, 109, 113, 1, 1, 1, '2026-12-22 09:00:00', 'CREEE'),
    (103, 109, 114, 1, 1, 1, '2026-12-22 09:00:00', 'CREEE'),
    (103, 109, 108, 0, 1, 0, NULL, NULL),
    (105, 112, 113, 1, 1, 1, '2026-12-30 09:00:00', 'CREEE'),
    (105, 112, 117, 1, 1, 1, '2026-12-30 09:00:00', 'CREEE'),
    (105, 112, 115, 1, 1, 1, '2026-12-30 09:00:00', 'CREEE');

INSERT INTO professeur_selection_workflow (commission_id, sujet_id, verrouillee) VALUES
    (101, 101, 1),
    (101, 103, 1),
    (102, 105, 1),
    (102, 106, 1),
    (103, 109, 1),
    (104, 102, 0),
    (104, 110, 0),
    (105, 112, 1);

INSERT INTO candidat_notification (id, type, etat, dateEnvoi, candidat_id, commission_id, sujet_id) VALUES
    (101, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-14 09:00:00', 101, 101, 101),
    (102, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-14 09:00:00', 102, 101, 101),
    (103, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-14 09:00:00', 104, 101, 101),
    (104, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-14 09:00:00', 105, 101, 103),
    (105, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-14 09:00:00', 102, 101, 103),
    (106, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-14 09:00:00', 106, 101, 103),
    (107, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-16 09:00:00', 107, 102, 105),
    (108, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-16 09:00:00', 108, 102, 105),
    (109, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-16 09:00:00', 109, 102, 105),
    (110, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-16 09:00:00', 110, 102, 106),
    (111, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-16 09:00:00', 107, 102, 106),
    (112, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-16 09:00:00', 111, 102, 106),
    (113, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-22 09:00:00', 112, 103, 109),
    (114, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-22 09:00:00', 113, 103, 109),
    (115, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-22 09:00:00', 114, 103, 109),
    (116, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-30 09:00:00', 113, 105, 112),
    (117, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-30 09:00:00', 117, 105, 112),
    (118, 'CONVOCATION_ENTRETIEN', 'CREEE', '2026-12-30 09:00:00', 115, 105, 112),
    (119, 'RESULTAT', 'EN_ATTENTE', '2026-12-28 10:00:00', 101, 101, 101),
    (120, 'RESULTAT', 'EN_ATTENTE', '2026-12-28 10:00:00', 102, 101, 101),
    (121, 'RESULTAT', 'EN_ATTENTE', '2026-12-28 10:00:00', 105, 101, 103),
    (122, 'RESULTAT', 'EN_ATTENTE', '2026-12-28 10:00:00', 102, 101, 103);

INSERT INTO directeur_pole_decision_conseil (id, dateConseil, reference, liste, observation, dateSaisie) VALUES
    (101, '2026-12-26', 'CED-STSM/2026/14', 'LP', 'Validation de la liste principale de la commission du 21 décembre du laboratoire SIA.', '2026-12-26 15:00:00'),
    (102, '2026-12-26', 'CED-STSM/2026/15', 'LA', 'Validation de la liste d''attente de la commission du 21 décembre du laboratoire SIA.', '2026-12-26 15:05:00');

INSERT INTO professeur_inscription (id, dateDiposeDossier, remarque, valider, candidat_id, sujet_id) VALUES
    (101, '2026-12-29', 'Dossier complet', 1, 105, 103),
    (102, '2026-12-30', NULL, 0, 101, 101);

COMMIT;

SELECT (SELECT COUNT(*) FROM professeur_professeur) AS professeurs, (SELECT COUNT(*) FROM professeur_sujet) AS sujets,
       (SELECT COUNT(*) FROM candidat_candidat) AS candidats, (SELECT COUNT(*) FROM candidat_postuler) AS candidatures,
       (SELECT COUNT(*) FROM professeur_commission) AS commissions, (SELECT COUNT(*) FROM professeur_inscription) AS inscriptions;
