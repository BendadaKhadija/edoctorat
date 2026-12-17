-- Google personnel identity links are provisioned only after institutional verification.
-- No users or roles are created by this migration or by OAuth login.
CREATE TABLE IF NOT EXISTS auth_google_identity (
    id             BIGINT       NOT NULL AUTO_INCREMENT,
    google_subject VARCHAR(255) NOT NULL,
    auth_user_id   INT          NOT NULL,
    linked_at      DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uk_google_identity_subject (google_subject),
    UNIQUE KEY uk_google_identity_user (auth_user_id),
    CONSTRAINT fk_google_identity_user
        FOREIGN KEY (auth_user_id) REFERENCES auth_user (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Only a SHA-256 digest is stored; each opaque exchange code is short-lived and single-use.
CREATE TABLE IF NOT EXISTS auth_google_login_code (
    code_hash    CHAR(64)    CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    auth_user_id INT         NOT NULL,
    expires_at   DATETIME(6) NOT NULL,
    consumed_at  DATETIME(6) NULL,
    created_at   DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (code_hash),
    KEY ix_google_login_user_expires (auth_user_id, expires_at),
    CONSTRAINT fk_google_login_code_user
        FOREIGN KEY (auth_user_id) REFERENCES auth_user (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
