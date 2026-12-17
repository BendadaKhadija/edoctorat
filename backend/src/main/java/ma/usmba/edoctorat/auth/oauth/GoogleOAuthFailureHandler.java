package ma.usmba.edoctorat.auth.oauth;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.authentication.AuthenticationFailureHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.List;

@Component
public class GoogleOAuthFailureHandler implements AuthenticationFailureHandler {

    private final String frontendUrl;

    public GoogleOAuthFailureHandler(
            @Value("${app.frontend-urls:http://localhost:5173}") List<String> frontendUrls) {
        this.frontendUrl = frontendUrls.get(0).replaceAll("/+$", "");
    }

    @Override
    public void onAuthenticationFailure(
            HttpServletRequest request,
            HttpServletResponse response,
            AuthenticationException exception) throws IOException, ServletException {
        response.sendRedirect(frontendUrl + "/connexion?oauthError=google_login_failed");
    }
}
