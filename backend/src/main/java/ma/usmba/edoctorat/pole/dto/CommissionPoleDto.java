package ma.usmba.edoctorat.pole.dto;

import ma.usmba.edoctorat.entity.Commission;
import ma.usmba.edoctorat.publics.dto.ProfesseurRefDto;
import ma.usmba.edoctorat.publics.dto.RefDto;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public record CommissionPoleDto(Long id, LocalDate dateCommission, LocalTime heure, String lieu,
                                RefDto labo, List<ProfesseurRefDto> professeurs) {

    public static CommissionPoleDto from(Commission c) {
        return new CommissionPoleDto(c.getId(), c.getDateCommission(), c.getHeure(), c.getLieu(),
                new RefDto(c.getLabo().getId(), c.getLabo().getNomLaboratoire()),
                c.getProfesseurs().stream().map(ProfesseurRefDto::from).toList());
    }
}
