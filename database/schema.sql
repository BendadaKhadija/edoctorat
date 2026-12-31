
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS professeur_inscription, professeur_examiner,
professeur_selection_workflow, professeur_selection,
candidat_postuler, candidat_notification, candidat_annexe, candidat_diplome, candidat_candidat,
professeur_commission_professeurs, professeur_commission, professeur_sujet,
professeur_formationdoctorale, professeur_laboratoire, professeur_ced,
professeur_professeur, professeur_etablissement, candidat_pays,
directeur_pole_calendrier, directeur_pole_decision_conseil, auth_user_groups, auth_user, auth_group;

SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE auth_group (
    id   INT NOT NULL AUTO_INCREMENT,
    name VARCHAR(150) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_auth_group_name (name)
)
ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE auth_user (
   id           INT          NOT NULL AUTO_INCREMENT,
   password     VARCHAR(128) NOT NULL,
   last_login   DATETIME(6)  NULL DEFAULT NULL,
   is_superuser TINYINT(1)   NOT NULL,
   username     VARCHAR(150) NOT NULL,
   first_name   VARCHAR(150) NOT NULL,
   last_name    VARCHAR(150) NOT NULL,
   email        VARCHAR(254) NOT NULL,
   is_staff     TINYINT(1)   NOT NULL,
   is_active    TINYINT(1)   NOT NULL,
   date_joined  DATETIME(6)  NOT NULL,
   PRIMARY KEY (id),
   UNIQUE KEY uk_auth_user_username (username),
   UNIQUE KEY uk_auth_user_email (email)
)  ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE auth_user_groups (
      id       BIGINT NOT NULL AUTO_INCREMENT,
      user_id  INT    NOT NULL,
      group_id INT    NOT NULL,
      PRIMARY KEY (id),
      UNIQUE KEY uk_user_group (user_id, group_id),
      CONSTRAINT fk_user_groups_user  FOREIGN KEY (user_id)  REFERENCES auth_user (id),
      CONSTRAINT fk_user_groups_group FOREIGN KEY (group_id) REFERENCES auth_group (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE TABLE candidat_pays (
   id  BIGINT       NOT NULL AUTO_INCREMENT,
   nom VARCHAR(255) NOT NULL,
   PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE professeur_etablissement (
  idEtablissement  VARCHAR(10)  NOT NULL,
  nomEtablissement VARCHAR(255) NOT NULL,
  PRIMARY KEY (idEtablissement)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE directeur_pole_calendrier (
   id        INT          NOT NULL AUTO_INCREMENT,
   action    VARCHAR(500) NOT NULL,
   actionAr  VARCHAR(500) NULL,
   dateDebut DATE         NOT NULL,
   dateFin   DATE         NOT NULL,
   pour      VARCHAR(50)  NOT NULL,
   PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- Décisions du conseil : le conseil valide une liste (LP ou LA) avant que le pôle la publie
CREATE TABLE directeur_pole_decision_conseil (
   id          BIGINT       NOT NULL AUTO_INCREMENT,
   dateConseil DATE         NOT NULL,
   reference   VARCHAR(100) NOT NULL,
   liste       VARCHAR(10)  NOT NULL,
   observation LONGTEXT     NULL,
   dateSaisie  DATETIME(6)  NOT NULL,
   PRIMARY KEY (id),
   UNIQUE KEY uk_decision_conseil_reference (reference)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE TABLE professeur_professeur (
   id               BIGINT       NOT NULL AUTO_INCREMENT,
   cin              VARCHAR(30)  NULL DEFAULT NULL,
   telProfesseur    VARCHAR(30)  NULL DEFAULT NULL,
   pathPhoto        VARCHAR(200) NULL DEFAULT NULL,
   grade            VARCHAR(10)  NULL DEFAULT NULL,
   specialite       VARCHAR(150) NULL DEFAULT NULL,
   numSOM           VARCHAR(50)  NULL DEFAULT NULL,
   nombreEncadrer   INT          NOT NULL,
   nombreProposer   INT          NOT NULL,
   etablissement_id VARCHAR(10)  NOT NULL,
   labo_id          BIGINT       NULL DEFAULT NULL,
   user_id          INT          NOT NULL,
   PRIMARY KEY (id),
   UNIQUE KEY uk_professeur_user (user_id),
   CONSTRAINT fk_professeur_etablissement FOREIGN KEY (etablissement_id)
       REFERENCES professeur_etablissement (idEtablissement),
   CONSTRAINT fk_professeur_user FOREIGN KEY (user_id)
       REFERENCES auth_user (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE professeur_ced (
    id           BIGINT       NOT NULL AUTO_INCREMENT,
    description  LONGTEXT     NULL,
    pathImage    VARCHAR(100) NULL DEFAULT NULL,
    initiale     VARCHAR(255) NULL DEFAULT NULL,
    titre        VARCHAR(255) NOT NULL,
    directeur_id BIGINT       NULL DEFAULT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_ced_directeur FOREIGN KEY (directeur_id) REFERENCES professeur_professeur (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE professeur_laboratoire (
    id               BIGINT       NOT NULL AUTO_INCREMENT,
    nomLaboratoire   VARCHAR(255) NOT NULL,
    description      LONGTEXT     NULL,
    pathImage        VARCHAR(100) NULL DEFAULT NULL,
    initial          VARCHAR(255) NULL DEFAULT NULL,
    ced_id           BIGINT       NOT NULL,
    directeur_id     BIGINT       NOT NULL,
    etablissement_id VARCHAR(10)  NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_labo_ced           FOREIGN KEY (ced_id)       REFERENCES professeur_ced (id),
    CONSTRAINT fk_labo_directeur     FOREIGN KEY (directeur_id) REFERENCES professeur_professeur (id),
    CONSTRAINT fk_labo_etablissement FOREIGN KEY (etablissement_id)
        REFERENCES professeur_etablissement (idEtablissement)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


ALTER TABLE professeur_professeur
ADD CONSTRAINT fk_professeur_labo FOREIGN KEY (labo_id) REFERENCES professeur_laboratoire (id);

CREATE TABLE professeur_formationdoctorale (
   id                BIGINT       NOT NULL AUTO_INCREMENT,
   pathImage         VARCHAR(100) NULL DEFAULT NULL,
   initiale          VARCHAR(255) NULL DEFAULT NULL,
   titre             VARCHAR(255) NOT NULL,
   axeDeRecherche    LONGTEXT     NULL,
   dateAccreditation DATE         NULL DEFAULT NULL,
   ced_id            BIGINT       NOT NULL,
   etablissement_id  VARCHAR(10)  NOT NULL,
   coordonnateur_id  BIGINT       NULL DEFAULT NULL,   -- ajout : coordonnateur de la formation (spécification du prof)
   PRIMARY KEY (id),
   CONSTRAINT fk_formation_ced           FOREIGN KEY (ced_id) REFERENCES professeur_ced (id),
   CONSTRAINT fk_formation_coordonnateur FOREIGN KEY (coordonnateur_id) REFERENCES professeur_professeur (id),
   CONSTRAINT fk_formation_etablissement FOREIGN KEY (etablissement_id)
       REFERENCES professeur_etablissement (idEtablissement)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;



CREATE TABLE professeur_sujet (
      id                    BIGINT       NOT NULL AUTO_INCREMENT,
      titre                 VARCHAR(255) NOT NULL,
      description           LONGTEXT     NULL,
      publier               TINYINT(1)   NOT NULL,
      coDirecteur_id        BIGINT       NULL DEFAULT NULL,
      formationDoctorale_id BIGINT       NOT NULL,
      professeur_id         BIGINT       NOT NULL,
      PRIMARY KEY (id),
      CONSTRAINT fk_sujet_codirecteur FOREIGN KEY (coDirecteur_id)        REFERENCES professeur_professeur (id),
      CONSTRAINT fk_sujet_formation   FOREIGN KEY (formationDoctorale_id) REFERENCES professeur_formationdoctorale (id),
      CONSTRAINT fk_sujet_professeur  FOREIGN KEY (professeur_id)         REFERENCES professeur_professeur (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE professeur_commission (
   id             BIGINT       NOT NULL AUTO_INCREMENT,
   dateCommission DATE         NOT NULL,
   lieu           VARCHAR(255) NOT NULL,
   heure          TIME(6)      NOT NULL,
   labo_id        BIGINT       NOT NULL,
   PRIMARY KEY (id),
   CONSTRAINT fk_commission_labo FOREIGN KEY (labo_id) REFERENCES professeur_laboratoire (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE professeur_commission_professeurs (
   id            BIGINT NOT NULL AUTO_INCREMENT,
   commission_id BIGINT NOT NULL,
   professeur_id BIGINT NOT NULL,
   PRIMARY KEY (id),
   UNIQUE KEY uk_commission_professeur (commission_id, professeur_id),
   CONSTRAINT fk_cp_commission FOREIGN KEY (commission_id) REFERENCES professeur_commission (id),
   CONSTRAINT fk_cp_professeur FOREIGN KEY (professeur_id) REFERENCES professeur_professeur (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;



CREATE TABLE candidat_candidat (
       id                  BIGINT       NOT NULL AUTO_INCREMENT,
       cne                 VARCHAR(30)  NOT NULL,
       cin                 VARCHAR(30)  NOT NULL,
       nomCandidatAr       VARCHAR(255) NULL DEFAULT NULL,
       prenomCandidatAr    VARCHAR(255) NULL DEFAULT NULL,
       adresse             LONGTEXT     NOT NULL,
       adresseAr           LONGTEXT     NULL,
       sexe                VARCHAR(20)  NULL DEFAULT NULL,
       villeDeNaissance    VARCHAR(255) NOT NULL,
       villeDeNaissanceAr  VARCHAR(255) NULL DEFAULT NULL,
       ville               VARCHAR(255) NOT NULL,
       dateDeNaissance     DATE         NOT NULL,
       typeDeHandiCape     VARCHAR(30)  NULL DEFAULT NULL,
       academie            VARCHAR(255) NULL DEFAULT NULL,
       telCandidat         VARCHAR(30)  NULL DEFAULT NULL,
       pathCv              VARCHAR(100) NULL DEFAULT NULL,
       pathPhoto           VARCHAR(100) NULL DEFAULT NULL,
       etatDossier         INT          NULL DEFAULT NULL,
       situation_familiale VARCHAR(50)  NULL DEFAULT NULL,
       pays_id             BIGINT       NOT NULL,
       user_id             INT          NOT NULL,
       fonctionaire        TINYINT(1)   NOT NULL,
       PRIMARY KEY (id),
       UNIQUE KEY uk_candidat_cne (cne),
       UNIQUE KEY uk_candidat_user (user_id),
       CONSTRAINT fk_candidat_pays FOREIGN KEY (pays_id) REFERENCES candidat_pays (id),
       CONSTRAINT fk_candidat_user FOREIGN KEY (user_id) REFERENCES auth_user (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE candidat_diplome (
      id             BIGINT       NOT NULL AUTO_INCREMENT,
      intitule       VARCHAR(255) NOT NULL,
      type           VARCHAR(500) NULL DEFAULT NULL,
      dateCommission DATE         NOT NULL,
      mention        VARCHAR(50)  NOT NULL,
      pays           VARCHAR(255) NOT NULL,
      etablissement  VARCHAR(255) NOT NULL,
      specialite     VARCHAR(255) NULL DEFAULT NULL,
      ville          VARCHAR(255) NOT NULL,
      province       VARCHAR(255) NOT NULL,
      moyen_generale DOUBLE       NOT NULL,
      candidat_id    BIGINT       NOT NULL,
      PRIMARY KEY (id),
      CONSTRAINT fk_diplome_candidat FOREIGN KEY (candidat_id) REFERENCES candidat_candidat (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE candidat_annexe (
     id         BIGINT       NOT NULL AUTO_INCREMENT,
     typeAnnexe VARCHAR(100) NOT NULL,
     titre      VARCHAR(255) NOT NULL,
     pathFile   VARCHAR(100) NOT NULL,
     diplome_id BIGINT       NOT NULL,
     PRIMARY KEY (id),
     CONSTRAINT fk_annexe_diplome FOREIGN KEY (diplome_id) REFERENCES candidat_diplome (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE candidat_notification (
       id            BIGINT       NOT NULL AUTO_INCREMENT,
       type          VARCHAR(255) NOT NULL,
       etat           VARCHAR(30)  NOT NULL DEFAULT 'EN_ATTENTE',
       dateEnvoi      DATETIME     NULL,
       candidat_id   BIGINT       NOT NULL,
       commission_id BIGINT       NULL DEFAULT NULL,
       sujet_id      BIGINT       NULL DEFAULT NULL,
       PRIMARY KEY (id),
       UNIQUE KEY uk_notification_commission_sujet_candidat_type
           (candidat_id, commission_id, sujet_id, type),
       CONSTRAINT fk_notification_candidat   FOREIGN KEY (candidat_id)   REFERENCES candidat_candidat (id),
       CONSTRAINT fk_notification_commission FOREIGN KEY (commission_id) REFERENCES professeur_commission (id),
       CONSTRAINT fk_notification_sujet      FOREIGN KEY (sujet_id)      REFERENCES professeur_sujet (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE candidat_postuler (
    id          BIGINT       NOT NULL AUTO_INCREMENT,
    pathFile    VARCHAR(100) NULL DEFAULT NULL,
    candidat_id BIGINT       NOT NULL,
    sujet_id    BIGINT       NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_postuler_candidat_sujet (candidat_id, sujet_id),   -- pas deux fois le même sujet
    CONSTRAINT fk_postuler_candidat FOREIGN KEY (candidat_id) REFERENCES candidat_candidat (id),
    CONSTRAINT fk_postuler_sujet    FOREIGN KEY (sujet_id)    REFERENCES professeur_sujet (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE TABLE professeur_examiner (
     id            BIGINT       NOT NULL AUTO_INCREMENT,
     decision      VARCHAR(255) NULL DEFAULT NULL,
     noteDossier   FLOAT        NULL,
     noteEntretien INT          NULL,
     noteEcrite    INT          NULL,
     langueDossier VARCHAR(50)  NULL,
     langueEntretien VARCHAR(50) NULL,
     publier       TINYINT(1)   NOT NULL,
     commission_id BIGINT       NOT NULL,
     sujet_id      BIGINT       NOT NULL,
     candidat_id   BIGINT       NOT NULL,
     valider       TINYINT(1)   NOT NULL,
     PRIMARY KEY (id),
     CONSTRAINT fk_examiner_commission FOREIGN KEY (commission_id) REFERENCES professeur_commission (id),
     CONSTRAINT fk_examiner_sujet      FOREIGN KEY (sujet_id)      REFERENCES professeur_sujet (id),
     CONSTRAINT fk_examiner_candidat   FOREIGN KEY (candidat_id)   REFERENCES candidat_candidat (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE professeur_selection (
    id                   BIGINT      NOT NULL AUTO_INCREMENT,
    commission_id        BIGINT      NOT NULL,
    sujet_id             BIGINT      NOT NULL,
    candidat_id          BIGINT      NOT NULL,
    selected             TINYINT(1)  NOT NULL DEFAULT 0,
    verrouillee          TINYINT(1)  NOT NULL DEFAULT 0,
    notification_envoyee TINYINT(1)  NOT NULL DEFAULT 0,
    notification_date    DATETIME    NULL,
    notification_etat    VARCHAR(30) NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_selection_commission_sujet_candidat (commission_id, sujet_id, candidat_id),
    CONSTRAINT fk_selection_commission FOREIGN KEY (commission_id) REFERENCES professeur_commission (id),
    CONSTRAINT fk_selection_sujet      FOREIGN KEY (sujet_id)      REFERENCES professeur_sujet (id),
    CONSTRAINT fk_selection_candidat   FOREIGN KEY (candidat_id)   REFERENCES candidat_candidat (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE professeur_selection_workflow (
    id            BIGINT      NOT NULL AUTO_INCREMENT,
    commission_id BIGINT      NOT NULL,
    sujet_id      BIGINT      NOT NULL,
    verrouillee   TINYINT(1)  NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    UNIQUE KEY uk_selection_workflow_commission_sujet (commission_id, sujet_id),
    CONSTRAINT fk_selection_workflow_commission FOREIGN KEY (commission_id) REFERENCES professeur_commission (id),
    CONSTRAINT fk_selection_workflow_sujet      FOREIGN KEY (sujet_id)      REFERENCES professeur_sujet (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE professeur_inscription (
    id                BIGINT       NOT NULL AUTO_INCREMENT,
    dateDiposeDossier DATE         NULL DEFAULT NULL,
    remarque          VARCHAR(255) NULL DEFAULT NULL,
    valider           TINYINT(1)   NOT NULL,
    candidat_id       BIGINT       NOT NULL,
    sujet_id          BIGINT       NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_inscription_candidat FOREIGN KEY (candidat_id) REFERENCES candidat_candidat (id),
    CONSTRAINT fk_inscription_sujet    FOREIGN KEY (sujet_id)    REFERENCES professeur_sujet (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;