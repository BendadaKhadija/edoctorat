package ma.usmba.edoctorat.professeur.dto;

import ma.usmba.edoctorat.entity.Sujet;
import ma.usmba.edoctorat.publics.dto.ProfesseurRefDto;
import ma.usmba.edoctorat.publics.dto.RefDto;

public record SujetDto(Long id, String titre, String description, Boolean publier,
                       ProfesseurRefDto professeur, ProfesseurRefDto coDirecteur,
                       RefDto formationDoctorale) {

    public static SujetDto from(Sujet sujet) {
        return new SujetDto(
                sujet.getId(),
                sujet.getTitre(),
                sujet.getDescription(),
                sujet.getPublier(),
                ProfesseurRefDto.from(sujet.getProfesseur()),
                ProfesseurRefDto.from(sujet.getCoDirecteur()),
                new RefDto(sujet.getFormationDoctorale().getId(),
                        sujet.getFormationDoctorale().getTitre())
        );
    }
}
