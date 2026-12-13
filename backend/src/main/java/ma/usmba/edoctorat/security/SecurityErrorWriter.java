package ma.usmba.edoctorat.security;

import jakarta.servlet.http.HttpServletResponse;
import ma.usmba.edoctorat.common.ApiError;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;

/**
 * Les erreurs 401/403 de Spring Security arrivent avant les contrôleurs,
 * donc le GlobalExceptionHandler ne les voit pas : on écrit nous-mêmes
 * la même réponse JSON {status, message, errors}.
 */
@Component
public class SecurityErrorWriter {

    private final ObjectMapper mapper;

    public SecurityErrorWriter(ObjectMapper mapper) {
        this.mapper = mapper;
    }

    public void ecrire(HttpServletResponse response, int status, String message) throws IOException {
        response.setStatus(status);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");
        mapper.writeValue(response.getOutputStream(), new ApiError(status, message));
    }
}
