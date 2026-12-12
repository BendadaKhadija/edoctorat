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

        AuthUser user = users.findByEmailIgnoreCase(email).orElse(null);
        if (user == null) {
            log.info("Connexion Google refusée : email inconnu");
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
