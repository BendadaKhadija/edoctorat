package ma.usmba.edoctorat.auth.oauth;

import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

@Component
public class GoogleOAuthAvailability {

    private final boolean enabled;

    public GoogleOAuthAvailability(Environment environment) {
        this.enabled = present(environment, "GOOGLE_CLIENT_ID")
                && present(environment, "GOOGLE_CLIENT_SECRET")
                && present(environment, "GOOGLE_REDIRECT_URI")
                && !Boolean.parseBoolean(environment.getProperty("app.security.dev-mode", "true"));
    }

    public boolean isEnabled() {
        return enabled;
    }

    private boolean present(Environment environment, String name) {
        String value = environment.getProperty(name);
        return value != null && !value.isBlank();
    }
}
