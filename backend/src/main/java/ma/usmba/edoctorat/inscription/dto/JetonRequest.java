package ma.usmba.edoctorat.inscription.dto;

import jakarta.validation.constraints.NotBlank;

/** Étape 2 : POST /api/verify-token/ (le jeton du lien reçu par email). */
public record JetonRequest(@NotBlank(message = "obligatoire") String token) {
}
