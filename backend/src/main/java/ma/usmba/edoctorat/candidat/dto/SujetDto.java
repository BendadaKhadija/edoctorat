package ma.usmba.edoctorat.candidat.dto;

import ma.usmba.edoctorat.entity.Sujet;
import ma.usmba.edoctorat.publics.dto.FormationDoctoraleDto;
import ma.usmba.edoctorat.publics.dto.ProfesseurRefDto;

/** Un sujet de these. Memes champs que src/app/models/Sujet.ts. */
public record SujetDto(Long id, String titre, String description, Boolean publier,
                       ProfesseurRefDto professeur, ProfesseurRefDto coDirecteur,
                       FormationDoctoraleDto formationDoctorale) {

    public static SujetDto from(Sujet s) {
        return new SujetDto(
                s.getId(), s.getTitre(), s.getDescription(), s.getPublier(),
                ProfesseurRefDto.from(s.getProfesseur()),
                ProfesseurRefDto.from(s.getCoDirecteur()),
                s.getFormationDoctorale() == null ? null : FormationDoctoraleDto.from(s.getFormationDoctorale()));
    }
}