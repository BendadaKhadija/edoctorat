package ma.usmba.edoctorat.professeur.dto;

import ma.usmba.edoctorat.entity.Sujet;
import ma.usmba.edoctorat.publics.dto.ProfesseurRefDto;
import ma.usmba.edoctorat.publics.dto.RefDto;

/** modifiable : false quand le professeur connecte est seulement co-directeur du sujet. */
public record SujetDto(Long id, String titre, String description, Boolean publier,
                       ProfesseurRefDto professeur, ProfesseurRefDto coDirecteur,
                       RefDto formationDoctorale, boolean modifiable) {

    public static SujetDto from(Sujet sujet) {
        return from(sujet, true);
    }

    /** Vue d'un professeur : seul le directeur du sujet peut le modifier ou le supprimer. */
    public static SujetDto pourProfesseur(Sujet sujet, Long professeurId) {
        return from(sujet, sujet.getProfesseur().getId().equals(professeurId));
    }

    private static SujetDto from(Sujet sujet, boolean modifiable) {
        return new SujetDto(
                sujet.getId(),
                sujet.getTitre(),
                sujet.getDescription(),
                sujet.getPublier(),
                ProfesseurRefDto.from(sujet.getProfesseur()),
                ProfesseurRefDto.from(sujet.getCoDirecteur()),
                new RefDto(sujet.getFormationDoctorale().getId(),
                        sujet.getFormationDoctorale().getTitre()),
                modifiable
        );
    }
}
