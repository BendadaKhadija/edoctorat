package ma.usmba.edoctorat.inscription.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

/**
 * Étape 3 : POST /api/register/candidat/.
 * L'email, le nom et le prénom ne sont pas ici : ils sont lus dans le jeton, donc l'email est vérifié.
 */
public record InscriptionCandidatRequest(
        @NotBlank(message = "obligatoire") String token,
        @NotBlank(message = "obligatoire") @Size(min = 8, message = "8 caractères au minimum") String password,
        @NotBlank(message = "obligatoire") @Size(max = 30, message = "trop long") String cne,
        @NotBlank(message = "obligatoire") @Size(max = 30, message = "trop long") String cin,
        @NotBlank(message = "obligatoire") String pays,
        @Size(max = 255, message = "trop long") String nomCandidatAr,
        @Size(max = 255, message = "trop long") String prenomCandidatAr,
        @NotBlank(message = "obligatoire") @Size(max = 500, message = "trop long") String adresse,
        @NotBlank(message = "obligatoire") @Pattern(regexp = "[MF]?", message = "M ou F") String sexe,
        @NotBlank(message = "obligatoire") @Size(max = 255, message = "trop long") String villeDeNaissance,
        @Size(max = 255, message = "trop long") String villeDeNaissanceAr,
        @NotBlank(message = "obligatoire") @Size(max = 255, message = "trop long") String ville,
        @NotNull(message = "obligatoire") @Past(message = "date invalide") LocalDate dateDeNaissance,
        @NotBlank(message = "obligatoire") @Size(max = 30, message = "trop long") String telCandidat) {
}
