package ma.usmba.edoctorat.auth.dto;

import jakarta.validation.constraints.NotBlank;

/** Corps de POST /api/token/ (mêmes noms que l'ancien frontend : username = email du candidat). */
public record LoginRequest(@NotBlank(message = "obligatoire") String username,
                           @NotBlank(message = "obligatoire") String password) {
}
