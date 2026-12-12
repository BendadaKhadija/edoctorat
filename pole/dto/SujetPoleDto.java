package ma.usmba.edoctorat.pole.dto;

import ma.usmba.edoctorat.entity.Sujet;
import ma.usmba.edoctorat.publics.dto.ProfesseurRefDto;
import ma.usmba.edoctorat.publics.dto.RefDto;

public record SujetPoleDto(Long id, String titre, String description, Boolean publier,
                           ProfesseurRefDto professeur, ProfesseurRefDto coDirecteur,
                           RefDto formationDoctorale, String laboratoire) {

    public static SujetPoleDto from(Sujet s) {
        var labo = s.getProfesseur().getLabo();
        return new SujetPoleDto(s.getId(), s.getTitre(), s.getDescription(), s.getPublier(),
                ProfesseurRefDto.from(s.getProfesseur()), ProfesseurRefDto.from(s.getCoDirecteur()),
                new RefDto(s.getFormationDoctorale().getId(), s.getFormationDoctorale().getTitre()),
                labo == null ? null : labo.getNomLaboratoire());
    }
}
