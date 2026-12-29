package ma.usmba.edoctorat.inscription.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Étape 1 : POST /api/confirm-email/.
 * Le nom est recopié dans l'email : seulement des lettres, pour qu'on ne puisse pas y glisser un lien.
 */
public record DemandeInscriptionRequest(
        @NotBlank(message = "obligatoire") @Email(message = "email invalide") @Size(max = 150, message = "trop long")
        String email,
        @NotBlank(message = "obligatoire") @Size(max = 100, message = "trop long")
        @Pattern(regexp = LETTRES, message = "lettres seulement")
        String nom,
        @NotBlank(message = "obligatoire") @Size(max = 100, message = "trop long")
        @Pattern(regexp = LETTRES, message = "lettres seulement")
        String prenom) {

    static final String LETTRES = "[\\p{L}\\p{M} '’-]*";
}
