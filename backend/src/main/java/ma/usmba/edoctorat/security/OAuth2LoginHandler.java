package ma.usmba.edoctorat.security;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import ma.usmba.edoctorat.entity.AuthUser;
import ma.usmba.edoctorat.repository.AuthUserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationFailureHandler;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

/**
 * Fin de la connexion Google du personnel (prof, directeurs, scolarité).
 *
 * Google nous dit seulement QUI est la personne (son email).
 * Ses rôles viennent de notre base (auth_user + auth_group) :
 *   - email connu, compte actif, pas seulement candidat → on crée nos jetons JWT
 *     et on renvoie vers React : /oauth2/callback#access=...&refresh=...
 *   - sinon → retour vers /connexion?erreur=... (aucun jeton).
 *
 * Les jetons sont mis après le # : le navigateur ne les envoie à aucun serveur.
 */
@Component
public class OAuth2LoginHandler implements AuthenticationSuccessHandler, AuthenticationFailureHandler {

    private static final Logger log = LoggerFactory.getLogger(OAuth2LoginHandler.class);

    private final AuthUserRepository users;
    private final JwtService jwtService;
    private final String frontendUrl;

    public OAuth2LoginHandler(AuthUserRepository users, JwtService jwtService,
                              @Value("${app.frontend-url:http://localhost:5173}") String frontendUrl) {
        this.users = users;
        this.jwtService = jwtService;
        this.frontendUrl = frontendUrl;
    }

    @Override
    @Transactional
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                        Authentication authentication) throws IOException {
        terminerSession(request);   // la session ne servait qu'à l'aller-retour avec Google

        OAuth2User google = (OAuth2User) authentication.getPrincipal();
        String email = google.getAttribute("email");
        Boolean emailVerifie = google.getAttribute("email_verified");

        if (email == null || !Boolean.TRUE.equals(emailVerifie)) {
            refuser(response, "Email Google non vérifié");
            return;
        }

        AuthUser user = chercherParEmail(email);
        if (user == null) {
            log.info("Connexion Google refusée : email inconnu ({})", masquer(email));
            refuser(response, "Ce compte Google n'est pas enregistré dans eDoctorat");
            return;
        }
        if (!Boolean.TRUE.equals(user.getActive())) {
            refuser(response, "Compte désactivé");
            return;
        }

        List<String> roles = Roles.de(user);
        // Un candidat se connecte avec son mot de passe, pas avec Google.
        if (roles.isEmpty() || (roles.size() == 1 && roles.contains(Roles.CANDIDAT))) {
            refuser(response, "Les candidats se connectent avec leur email et mot de passe");
            return;
        }

        user.setLastLogin(LocalDateTime.now());
        String access = jwtService.creerAccess(user.getUsername(), roles);
        String refresh = jwtService.creerRefresh(user.getUsername());
        response.sendRedirect(frontendUrl + "/oauth2/callback#access=" + access + "&refresh=" + refresh);
    }

    @Override
    public void onAuthenticationFailure(HttpServletRequest request, HttpServletResponse response,
                                        AuthenticationException exception) throws IOException {
        terminerSession(request);
        log.info("Connexion Google échouée : {}", exception.getMessage());
        refuser(response, "La connexion avec Google a échoué");
    }

    /**
     * Cherche le compte de cet email. Pour Gmail, les points et un "+..." ne comptent pas :
     * Google peut renvoyer "prenom.nom@gmail.com" alors que la base a "prenomnom@gmail.com".
     */
    private AuthUser chercherParEmail(String email) {
        AuthUser exact = users.findByEmailIgnoreCase(email).orElse(null);
        if (exact != null || !estGmail(email)) {
            return exact;
        }
        String cle = normaliserGmail(email);
        return users.findAll().stream()
                .filter(u -> u.getEmail() != null && estGmail(u.getEmail()))
                .filter(u -> normaliserGmail(u.getEmail()).equals(cle))
                .findFirst()
                .orElse(null);
    }

    private static boolean estGmail(String email) {
        String e = email.toLowerCase(Locale.ROOT);
        return e.endsWith("@gmail.com") || e.endsWith("@googlemail.com");
    }

    /** "Prenom.Nom+test@gmail.com" -> "prenomnom@gmail.com" */
    static String normaliserGmail(String email) {
        String e = email.trim().toLowerCase(Locale.ROOT);
        int arobase = e.indexOf('@');
        String local = e.substring(0, arobase);
        int plus = local.indexOf('+');
        if (plus >= 0) {
            local = local.substring(0, plus);
        }
        return local.replace(".", "") + "@gmail.com";
    }

    /** Pour les logs : "has***@gmail.com", jamais l'adresse entière. */
    private static String masquer(String email) {
        int arobase = email.indexOf('@');
        if (arobase <= 0) {
            return "***";
        }
        return email.substring(0, Math.min(3, arobase)) + "***" + email.substring(arobase);
    }

    private void refuser(HttpServletResponse response, String message) throws IOException {
        response.sendRedirect(frontendUrl + "/connexion?erreur="
                + URLEncoder.encode(message, StandardCharsets.UTF_8));
    }

    private static void terminerSession(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
    }
}
