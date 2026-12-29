package ma.usmba.edoctorat.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Corps de POST /api/request-password-reset/. */
public record MotDePasseOublieRequest(
        @NotBlank(message = "obligatoire") @Email(message = "email invalide") @Size(max = 150, message = "trop long")
        String email) {
}
