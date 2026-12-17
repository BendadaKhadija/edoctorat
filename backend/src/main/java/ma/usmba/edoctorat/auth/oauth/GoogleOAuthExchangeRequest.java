package ma.usmba.edoctorat.auth.oauth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record GoogleOAuthExchangeRequest(
        @NotBlank @Size(max = 128) String code) {
}
