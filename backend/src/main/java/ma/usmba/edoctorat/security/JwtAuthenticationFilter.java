package ma.usmba.edoctorat.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

/**
 * Passe sur chaque requête, avant les contrôleurs.
 * S'il y a "Authorization: Bearer <jeton>", on vérifie le jeton et on place
 * l'utilisateur dans le SecurityContext : c'est lui le Principal de la requête.
 *
 * Pas de @Component : il est créé dans SecurityConfig, sinon Spring Boot
 * l'ajouterait une deuxième fois comme filtre ordinaire.
 */
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private static final String PREFIXE = "Bearer ";

    private final JwtService jwtService;
    private final SecurityErrorWriter erreurs;

    public JwtAuthenticationFilter(JwtService jwtService, SecurityErrorWriter erreurs) {
        this.jwtService = jwtService;
        this.erreurs = erreurs;
    }

    /** /api/token/ et /api/token/refresh/ ne demandent pas de jeton d'accès. */
    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return request.getRequestURI().startsWith("/api/token/");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String entete = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (entete == null || !entete.startsWith(PREFIXE)) {
            chain.doFilter(request, response);          // pas de jeton : utilisateur anonyme
            return;
        }

        try {
            Jwt jwt = jwtService.lire(entete.substring(PREFIXE.length()).trim(), JwtService.TYPE_ACCESS);
            List<String> roles = jwt.getClaimAsStringList("roles");
            List<SimpleGrantedAuthority> autorites = roles == null ? List.of()
                    : roles.stream().map(SimpleGrantedAuthority::new).toList();

            UsernamePasswordAuthenticationToken authentication =
                    UsernamePasswordAuthenticationToken.authenticated(jwt.getSubject(), null, autorites);
            authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
            SecurityContextHolder.getContext().setAuthentication(authentication);
        } catch (JwtException e) {
            // Jeton faux ou expiré : 401 tout de suite, le frontend fera un refresh.
            SecurityContextHolder.clearContext();
            erreurs.ecrire(response, HttpServletResponse.SC_UNAUTHORIZED, "Jeton invalide ou expiré");
            return;
        }
        chain.doFilter(request, response);
    }
}
