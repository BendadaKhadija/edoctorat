package ma.usmba.edoctorat.auth.oauth;

import ma.usmba.edoctorat.common.BusinessException;
import ma.usmba.edoctorat.entity.AuthGroup;
import ma.usmba.edoctorat.entity.AuthUser;
import ma.usmba.edoctorat.repository.AuthUserRepository;
import ma.usmba.edoctorat.security.JwtService;
import ma.usmba.edoctorat.security.Roles;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.HexFormat;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class GoogleOAuthServiceTest {

    private JdbcTemplate jdbc;
    private AuthUserRepository users;
    private JwtService jwtService;
    private GoogleOAuthService service;

    @BeforeEach
    void setUp() {
        jdbc = mock(JdbcTemplate.class);
        users = mock(AuthUserRepository.class);
        jwtService = new JwtService("qa-only-test-key-that-is-at-least-32-bytes", 30, 24);
        service = new GoogleOAuthService(jdbc, users, jwtService);
    }

    @Test
    void echangeUneIdentiteGooglePreAssocieeEtGardeTousLesRolesUniversitaires() throws Exception {
        AuthUser user = professeurActif();
        when(jdbc.queryForObject(anyString(), eq(Integer.class), eq("google-sub-qa")))
                .thenReturn(42);
        when(users.findById(42)).thenReturn(Optional.of(user));
        when(jdbc.update(startsWith("DELETE FROM auth_google_login_code"),
                any(Timestamp.class), any(Timestamp.class))).thenReturn(0);
        when(jdbc.update(startsWith("INSERT INTO auth_google_login_code"),
                anyString(), eq(42), any(Timestamp.class))).thenReturn(1);

        String code = service.creerCodeEchange("google-sub-qa");

        assertEquals(43, code.length());
        String codeHash = sha256(code);
        verify(jdbc).update(startsWith("INSERT INTO auth_google_login_code"),
                eq(codeHash), eq(42), any(Timestamp.class));

        HashMap<String, Object> row = new HashMap<>();
        row.put("auth_user_id", 42);
        row.put("expires_at", Timestamp.valueOf(LocalDateTime.now().plusMinutes(1)));
        row.put("consumed_at", null);
        when(jdbc.queryForList(contains("FOR UPDATE"), eq(codeHash))).thenReturn(List.of(row));
        when(jdbc.update(contains("SET consumed_at"), any(Timestamp.class), eq(codeHash)))
                .thenReturn(1);

        var tokens = service.echangerCode(code);
        var access = jwtService.lire(tokens.access(), JwtService.TYPE_ACCESS);

        assertEquals("qa-professeur", access.getSubject());
        assertEquals(List.of("ROLE_DIRECTEUR_LABO", "ROLE_PROFESSEUR"),
                access.getClaimAsStringList("roles"));
        verify(jdbc).update(contains("SET consumed_at"), any(Timestamp.class), eq(codeHash));
    }

    @Test
    void refuseUnCompteSansRoleProfesseurSansCreerDeCode() {
        AuthUser user = new AuthUser();
        user.setId(42);
        user.setUsername("qa-autre-role");
        user.setActive(true);
        user.setGroups(Set.of(groupe("directeur_labo")));
        when(jdbc.queryForObject(anyString(), eq(Integer.class), eq("google-sub-qa")))
                .thenReturn(42);
        when(users.findById(42)).thenReturn(Optional.of(user));

        assertThrows(BusinessException.class, () -> service.creerCodeEchange("google-sub-qa"));

        verify(jdbc, never()).update(startsWith("INSERT INTO auth_google_login_code"),
                any(), any(), any());
    }

    @Test
    void refuseUnCodeDejaConsomme() throws Exception {
        String code = "one-time-qa-code";
        HashMap<String, Object> row = new HashMap<>();
        row.put("auth_user_id", 42);
        row.put("expires_at", Timestamp.valueOf(LocalDateTime.now().plusMinutes(1)));
        row.put("consumed_at", Timestamp.valueOf(LocalDateTime.now()));
        when(jdbc.queryForList(contains("FOR UPDATE"), eq(sha256(code)))).thenReturn(List.of(row));

        assertThrows(BusinessException.class, () -> service.echangerCode(code));

        verify(jdbc, never()).update(contains("SET consumed_at"), any(), any());
    }

    private AuthUser professeurActif() {
        AuthUser user = new AuthUser();
        user.setId(42);
        user.setUsername("qa-professeur");
        user.setActive(true);
        user.setGroups(Set.of(groupe("professeur"), groupe("directeur_labo")));
        return user;
    }

    private AuthGroup groupe(String name) {
        AuthGroup group = new AuthGroup();
        group.setName(name);
        return group;
    }

    private String sha256(String value) throws Exception {
        return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256")
                .digest(value.getBytes(StandardCharsets.UTF_8)));
    }
}
