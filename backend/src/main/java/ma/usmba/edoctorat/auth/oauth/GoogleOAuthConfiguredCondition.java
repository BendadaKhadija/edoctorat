package ma.usmba.edoctorat.auth.oauth;

import org.springframework.context.annotation.Condition;
import org.springframework.context.annotation.ConditionContext;
import org.springframework.core.type.AnnotatedTypeMetadata;

public class GoogleOAuthConfiguredCondition implements Condition {

    @Override
    public boolean matches(ConditionContext context, AnnotatedTypeMetadata metadata) {
        var environment = context.getEnvironment();
        return present(environment.getProperty("GOOGLE_CLIENT_ID"))
                && present(environment.getProperty("GOOGLE_CLIENT_SECRET"))
                && present(environment.getProperty("GOOGLE_REDIRECT_URI"))
                && !Boolean.parseBoolean(
                environment.getProperty("app.security.dev-mode", "true"));
    }

    private boolean present(String value) {
        return value != null && !value.isBlank();
    }
}
