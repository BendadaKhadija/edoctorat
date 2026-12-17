package ma.usmba.edoctorat.auth.oauth;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import ma.usmba.edoctorat.common.BusinessException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.List;

@Component
public class GoogleOAuthSuccessHandler implements AuthenticationSuccessHandler {

    private final GoogleOAuthService service;
    private final String frontendUrl;

    public GoogleOAuthSuccessHandler(
            GoogleOAuthService service,
            @Value("${app.frontend-urls:http://localhost:5173}") List<String> frontendUrls) {
        this.service = service;
        this.frontendUrl = frontendUrls.get(0).replaceAll("/+$", "");
    }

    @Override
    public void onAuthenticationSuccess(
            HttpServletRequest request,
            HttpServletResponse response,
            Authentication authentication) throws IOException, ServletException {
        try {
            if (!(authentication.getPrincipal() instanceof OidcUser user)) {
                throw new BusinessException("Identité OpenID Connect requise");
            }
            String code = service.creerCodeEchange(user.getSubject());
            invaliderSession(request);
            response.sendRedirect(frontendUrl + "/oauth2/callback#code="
                    + URLEncoder.encode(code, StandardCharsets.UTF_8));
        } catch (BusinessException exception) {
            invaliderSession(request);
            response.sendRedirect(frontendUrl + "/connexion?oauthError=account_not_authorized");
        }
    }

    private void invaliderSession(HttpServletRequest request) {
        var session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
    }
}
