-- Migration commission workflow - Personne 4.
-- Cible autorisee : edoctorat_qa uniquement. Voir docs/personne4-qa-validation.md.

SET @p4_migration_sql = CASE
    WHEN NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = DATABASE()
          AND table_name = 'professeur_examiner'
          AND column_name = 'noteDossier'
    ) THEN 'ALTER TABLE professeur_examiner ADD COLUMN noteDossier FLOAT NULL'
    WHEN EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = DATABASE()
          AND table_name = 'professeur_examiner'
          AND column_name = 'noteDossier'
          AND is_nullable = 'NO'
    ) THEN 'ALTER TABLE professeur_examiner MODIFY COLUMN noteDossier FLOAT NULL'
    ELSE 'SELECT 1'
END;
PREPARE p4_migration_stmt FROM @p4_migration_sql;
EXECUTE p4_migration_stmt;
DEALLOCATE PREPARE p4_migration_stmt;

SET @p4_migration_sql = CASE
    WHEN NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = DATABASE()
          AND table_name = 'professeur_examiner'
          AND column_name = 'noteEntretien'
    ) THEN 'ALTER TABLE professeur_examiner ADD COLUMN noteEntretien INT NULL'
    WHEN EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = DATABASE()
          AND table_name = 'professeur_examiner'
          AND column_name = 'noteEntretien'
          AND is_nullable = 'NO'
    ) THEN 'ALTER TABLE professeur_examiner MODIFY COLUMN noteEntretien INT NULL'
    ELSE 'SELECT 1'
END;
PREPARE p4_migration_stmt FROM @p4_migration_sql;
EXECUTE p4_migration_stmt;
DEALLOCATE PREPARE p4_migration_stmt;

SET @p4_migration_sql = IF(
    EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = DATABASE()
          AND table_name = 'professeur_examiner'
          AND column_name = 'noteEcrite'
    ),
    'SELECT 1',
    'ALTER TABLE professeur_examiner ADD COLUMN noteEcrite INT NULL'
);
PREPARE p4_migration_stmt FROM @p4_migration_sql;
EXECUTE p4_migration_stmt;
DEALLOCATE PREPARE p4_migration_stmt;

SET @p4_migration_sql = IF(
    EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = DATABASE()
          AND table_name = 'professeur_examiner'
          AND column_name = 'langueDossier'
    ),
    'SELECT 1',
    'ALTER TABLE professeur_examiner ADD COLUMN langueDossier VARCHAR(50) NULL'
);
PREPARE p4_migration_stmt FROM @p4_migration_sql;
EXECUTE p4_migration_stmt;
DEALLOCATE PREPARE p4_migration_stmt;

SET @p4_migration_sql = IF(
    EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = DATABASE()
          AND table_name = 'professeur_examiner'
          AND column_name = 'langueEntretien'
    ),
    'SELECT 1',
    'ALTER TABLE professeur_examiner ADD COLUMN langueEntretien VARCHAR(50) NULL'
);
PREPARE p4_migration_stmt FROM @p4_migration_sql;
EXECUTE p4_migration_stmt;
DEALLOCATE PREPARE p4_migration_stmt;

SET @p4_migration_sql = IF(
    EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = DATABASE()
          AND table_name = 'candidat_notification'
          AND column_name = 'etat'
    ),
    'SELECT 1',
    'ALTER TABLE candidat_notification ADD COLUMN etat VARCHAR(30) NOT NULL DEFAULT ''EN_ATTENTE'''
);
PREPARE p4_migration_stmt FROM @p4_migration_sql;
EXECUTE p4_migration_stmt;
DEALLOCATE PREPARE p4_migration_stmt;

SET @p4_migration_sql = IF(
    EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = DATABASE()
          AND table_name = 'candidat_notification'
          AND column_name = 'dateEnvoi'
    ),
    'SELECT 1',
    'ALTER TABLE candidat_notification ADD COLUMN dateEnvoi DATETIME NULL'
);
PREPARE p4_migration_stmt FROM @p4_migration_sql;
EXECUTE p4_migration_stmt;
DEALLOCATE PREPARE p4_migration_stmt;

SET @p4_migration_sql = IF(
    EXISTS (
        SELECT 1 FROM information_schema.statistics
        WHERE table_schema = DATABASE()
          AND table_name = 'candidat_notification'
          AND index_name = 'uk_notification_commission_sujet_candidat_type'
    ),
    'SELECT 1',
    'ALTER TABLE candidat_notification ADD UNIQUE KEY uk_notification_commission_sujet_candidat_type (candidat_id, commission_id, sujet_id, type)'
);
PREPARE p4_migration_stmt FROM @p4_migration_sql;
EXECUTE p4_migration_stmt;
DEALLOCATE PREPARE p4_migration_stmt;

CREATE TABLE IF NOT EXISTS professeur_selection (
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

CREATE TABLE IF NOT EXISTS professeur_selection_workflow (
    id            BIGINT      NOT NULL AUTO_INCREMENT,
    commission_id BIGINT      NOT NULL,
    sujet_id      BIGINT      NOT NULL,
    verrouillee   TINYINT(1)  NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    UNIQUE KEY uk_selection_workflow_commission_sujet (commission_id, sujet_id),
    CONSTRAINT fk_selection_workflow_commission FOREIGN KEY (commission_id) REFERENCES professeur_commission (id),
    CONSTRAINT fk_selection_workflow_sujet      FOREIGN KEY (sujet_id)      REFERENCES professeur_sujet (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
