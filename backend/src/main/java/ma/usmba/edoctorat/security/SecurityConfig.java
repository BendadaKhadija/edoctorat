package ma.usmba.edoctorat.security;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

/**
 * Configuration de Spring Security.
 *
 * app.security.dev-mode=true (pendant le développement) :
 *   tout est autorisé et les @PreAuthorize sont ignorés, pour que personne ne soit bloqué.
 *   Un jeton envoyé est quand même lu : l'utilisateur du jeton devient le Principal.
 * app.security.dev-mode=false (intégration et démo) :
 *   sans jeton → 401, mauvais rôle → 403 (voir MethodSecurityConfig).
 */
@Configuration
public class SecurityConfig {

    /** Ouvert à tous, même avec la vraie sécurité. */
    private static final String[] URLS_PUBLIQUES = {
            "/api/token/", "/api/token/refresh/",
            "/api/formation-doctorale/", "/api/get_labo_candidat/", "/api/get-calendrier/", "/api/get-base-config/",
            "/api/confirm-email/", "/api/verify-token/", "/api/register/candidat/", "/api/get-pays/",
            "/api/request-password-reset/", "/api/perform-password-reset/",
            "/media/**", "/error",
            "/oauth2/authorization/**", "/login/oauth2/code/**"   // aller-retour avec Google
    };

    private static final Logger log = LoggerFactory.getLogger(SecurityConfig.class);

    @Value("${app.security.dev-mode:true}")
    private boolean devMode;

    /** true : HTTPS sur server.port, et le port HTTP (app.http-port) redirige vers lui (voir HttpsConfig). */
    @Value("${app.https:false}")
    private boolean https;

    @Value("${app.http-port:8082}")
    private int httpPort;

    @Value("${server.port:8443}")
    private int httpsPort;

    /**
     * HSTS : le navigateur retient qu'il faut toujours utiliser HTTPS pour ce nom de domaine.
     * Seulement en production : sur localhost, il bloquerait aussi les autres projets en http://localhost.
     */
    @Value("${app.hsts:false}")
    private boolean hsts;

    @Value("${app.frontend-urls:http://localhost:5173,https://localhost:5173}")
    private List<String> frontendUrls;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http, JwtService jwtService,
                                           SecurityErrorWriter erreurs, ObjectProvider<OAuth2LoginHandler> oauth2Handlers,
                                           ObjectProvider<ClientRegistrationRepository> clientsGoogle)
            throws Exception {
        http
                .csrf(csrf -> csrf.disable())                       // API REST avec jeton : pas de CSRF
                .cors(Customizer.withDefaults())                    // utilise corsConfigurationSource() plus bas
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS)) // le jeton suffit
                .httpBasic(basic -> basic.disable())
                .formLogin(form -> form.disable())
                .exceptionHandling(e -> e
                        .authenticationEntryPoint((req, res, ex) ->
                                erreurs.ecrire(res, 401, "Authentification requise"))   // pas connecté
                        .accessDeniedHandler((req, res, ex) ->
                                erreurs.ecrire(res, 403, "Accès refusé")))              // mauvais rôle
                .addFilterBefore(new JwtAuthenticationFilter(jwtService, erreurs),
                        UsernamePasswordAuthenticationFilter.class);

        if (https) {
            http.portMapper(ports -> ports.http(httpPort).mapsTo(httpsPort))
                    .redirectToHttps(Customizer.withDefaults());    // http://...:8082 → https://...:8443
        }
        if (!hsts) {
            http.headers(h -> h.httpStrictTransportSecurity(s -> s.disable()));
        }

        // Connexion Google du personnel : /oauth2/authorization/google → Google → /login/oauth2/code/google.
        // Seulement si client-id/client-secret sont dans application-local.properties,
        // sinon l'application démarre quand même (sans le bouton Google).
        OAuth2LoginHandler oauth2Handler = oauth2Handlers.getIfAvailable(); // absent dans certains tests
        if (clientsGoogle.getIfAvailable() != null && oauth2Handler != null) {
            http.oauth2Login(oauth -> oauth
                    .successHandler(oauth2Handler)
                    .failureHandler(oauth2Handler));
        } else {
            log.warn("Pas de client Google configuré : la connexion du personnel (OAuth2) est désactivée");
        }

        if (devMode) {
            http.authorizeHttpRequests(auth -> auth.anyRequest().permitAll());
        } else {
            http.authorizeHttpRequests(auth -> auth
                    .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()   // pré-vérification CORS du navigateur
                    .requestMatchers(URLS_PUBLIQUES).permitAll()
                    .anyRequest().authenticated());
        }
        return http.build();
    }

    /** Le frontend React (autre port) a le droit d'appeler l'API. */
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(frontendUrls);
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        config.setExposedHeaders(List.of("Content-Disposition"));    // nom des PDF téléchargés
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();                    // pour hacher les mots de passe
    }

    /** Vérifie username + mot de passe avec la base (utilisé par POST /api/token/). */
    @Bean
    public AuthenticationManager authenticationManager(UserDetailsService userDetailsService,
                                                       PasswordEncoder passwordEncoder) {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider(userDetailsService);
        provider.setPasswordEncoder(passwordEncoder);
        return new ProviderManager(provider);
    }
}
