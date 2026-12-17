package ma.usmba.edoctorat.auth.oauth;

import ma.usmba.edoctorat.auth.dto.TokenResponse;
import ma.usmba.edoctorat.common.BusinessException;
import ma.usmba.edoctorat.entity.AuthUser;
import ma.usmba.edoctorat.repository.AuthUserRepository;
import ma.usmba.edoctorat.security.JwtService;
import ma.usmba.edoctorat.security.Roles;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;

@Service
public class GoogleOAuthService {

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final int CODE_LIFETIME_MINUTES = 2;
    private static final String ROLE_PROFESSEUR = "ROLE_PROFESSEUR";

    private final JdbcTemplate jdbc;
    private final AuthUserRepository users;
    private final JwtService jwtService;

    public GoogleOAuthService(
            JdbcTemplate jdbc,
            AuthUserRepository users,
            JwtService jwtService) {
        this.jdbc = jdbc;
        this.users = users;
        this.jwtService = jwtService;
    }

    @Transactional
    public String creerCodeEchange(String googleSubject) {
        if (googleSubject == null || googleSubject.isBlank()) {
            throw compteNonAutorise();
        }

        Integer userId;
        try {
            userId = jdbc.queryForObject(
                    "SELECT auth_user_id FROM auth_google_identity WHERE google_subject = ?",
                    Integer.class,
                    googleSubject);
        } catch (EmptyResultDataAccessException exception) {
            throw compteNonAutorise();
        }

        AuthUser user = utilisateurProfesseurActif(userId);
        LocalDateTime maintenant = LocalDateTime.now();
        jdbc.update(
                "DELETE FROM auth_google_login_code " +
                        "WHERE expires_at < ? OR (consumed_at IS NOT NULL AND consumed_at < ?)",
                Timestamp.valueOf(maintenant),
                Timestamp.valueOf(maintenant.minusDays(1)));

        byte[] randomCode = new byte[32];
        RANDOM.nextBytes(randomCode);
        String code = Base64.getUrlEncoder().withoutPadding().encodeToString(randomCode);
        LocalDateTime expiration = maintenant.plusMinutes(CODE_LIFETIME_MINUTES);
        jdbc.update(
                "INSERT INTO auth_google_login_code (code_hash, auth_user_id, expires_at) " +
                        "VALUES (?, ?, ?)",
                hash(code),
                user.getId(),
                Timestamp.valueOf(expiration));
        return code;
    }

    @Transactional
    public TokenResponse echangerCode(String code) {
        if (code == null || code.isBlank() || code.length() > 128) {
            throw codeInvalide();
        }

        List<Map<String, Object>> rows = jdbc.queryForList(
                "SELECT auth_user_id, expires_at, consumed_at " +
                        "FROM auth_google_login_code WHERE code_hash = ? FOR UPDATE",
                hash(code));
        if (rows.isEmpty()) {
            throw codeInvalide();
        }

        Map<String, Object> row = rows.get(0);
        LocalDateTime expiration = ((Timestamp) row.get("expires_at")).toLocalDateTime();
        if (row.get("consumed_at") != null || !expiration.isAfter(LocalDateTime.now())) {
            throw codeInvalide();
        }

        int consumed = jdbc.update(
                "UPDATE auth_google_login_code SET consumed_at = ? " +
                        "WHERE code_hash = ? AND consumed_at IS NULL",
                Timestamp.valueOf(LocalDateTime.now()),
                hash(code));
        if (consumed != 1) {
            throw codeInvalide();
        }

        Integer userId = ((Number) row.get("auth_user_id")).intValue();
        AuthUser user = utilisateurProfesseurActif(userId);
        List<String> roles = Roles.de(user);
        return new TokenResponse(
                jwtService.creerAccess(user.getUsername(), roles),
                jwtService.creerRefresh(user.getUsername()));
    }

    private AuthUser utilisateurProfesseurActif(Integer userId) {
        AuthUser user = users.findById(userId)
                .filter(account -> Boolean.TRUE.equals(account.getActive()))
                .orElseThrow(this::compteNonAutorise);
        if (!Roles.de(user).contains(ROLE_PROFESSEUR)) {
            throw compteNonAutorise();
        }
        return user;
    }

    private BusinessException compteNonAutorise() {
        return new BusinessException(HttpStatus.FORBIDDEN,
                "Compte universitaire non autorisé pour cet accès");
    }

    private BusinessException codeInvalide() {
        return new BusinessException(HttpStatus.UNAUTHORIZED,
                "Code de connexion invalide ou expiré");
    }

    private String hash(String value) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256")
                    .digest(value.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 indisponible", exception);
        }
    }
}
