package ma.usmba.edoctorat.security;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;

/**
 * Authorization : active les @PreAuthorize("hasRole('...')") des contrôleurs.
 * Seulement quand app.security.dev-mode=false, pour ne pas bloquer l'équipe pendant le développement.
 */
@Configuration
@EnableMethodSecurity
@ConditionalOnProperty(name = "app.security.dev-mode", havingValue = "false")
public class MethodSecurityConfig {
}
