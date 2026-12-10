package ma.usmba.edoctorat.publics.dto;

import ma.usmba.edoctorat.entity.Professeur;

/** Professeur réduit : {id, nom, prenom}. */
public record ProfesseurRefDto(Long id, String nom, String prenom) {

    public static ProfesseurRefDto from(Professeur p) {
        if (p == null) {
            return null;
        }
        return new ProfesseurRefDto(p.getId(), p.getUser().getLastName(), p.getUser().getFirstName());
    }
}
