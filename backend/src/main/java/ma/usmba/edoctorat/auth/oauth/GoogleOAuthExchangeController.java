package ma.usmba.edoctorat.auth.oauth;

import jakarta.validation.Valid;
import ma.usmba.edoctorat.auth.dto.TokenResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth/oauth2")
public class GoogleOAuthExchangeController {

    private final GoogleOAuthAvailability availability;
    private final GoogleOAuthService service;

    public GoogleOAuthExchangeController(
            GoogleOAuthAvailability availability,
            GoogleOAuthService service) {
        this.availability = availability;
        this.service = service;
    }

    @GetMapping("/google/status/")
    public GoogleOAuthStatus status() {
        return new GoogleOAuthStatus(availability.isEnabled());
    }

    @PostMapping("/google/exchange/")
    public TokenResponse exchange(@Valid @RequestBody GoogleOAuthExchangeRequest request) {
        return service.echangerCode(request.code());
    }
}
