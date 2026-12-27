package ma.usmba.edoctorat.auth.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Corps de PATCH /api/perform-password-reset/ : le jeton du lien et le nouveau mot de passe. */
public record NouveauMotDePasseRequest(
        @NotBlank(message = "obligatoire") String token,
        @NotBlank(message = "obligatoire") @Size(min = 8, message = "8 caractères au minimum") String password) {
}
