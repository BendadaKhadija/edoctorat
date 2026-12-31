package ma.usmba.edoctorat.professeur.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Champs modifiables du profil. L'email (identifiant OAuth2), le laboratoire et l'établissement
 * (ils décident des données accessibles) restent gérés par l'administration.
 */
public record ProfilRequest(@NotBlank @Size(max = 150) String nom,
                            @NotBlank @Size(max = 150) String prenom,
                            @Size(max = 30) String telephone,
                            @Size(max = 10) String grade,
                            @Size(max = 150) String specialite,
                            Boolean supprimerPhoto) {
}
