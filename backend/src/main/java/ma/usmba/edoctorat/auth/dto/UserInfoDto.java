package ma.usmba.edoctorat.auth.dto;

import java.util.List;

/**
 * Réponse de GET /api/get-user-info/ (format UserInfo de l'ancien frontend).
 * groups : noms des groupes ("candidat", "professeur", "directeur_labo"...).
 * misc   : seulement pour un professeur, sinon null.
 */
public record UserInfoDto(String nom, String prenom, String email, String pathPhoto,
                          List<String> groups, Misc misc) {

    public record Misc(String grade, Integer nombreEncadrer, Integer nombreProposer) {
    }
}
