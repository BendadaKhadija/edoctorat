package ma.usmba.edoctorat.commission.dto;

import ma.usmba.edoctorat.entity.Commission;
import ma.usmba.edoctorat.publics.dto.ProfesseurRefDto;
import ma.usmba.edoctorat.publics.dto.RefDto;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

/** Format partagé avec Personne 4 (convocation, pages du labo). */
public record CommissionDto(Long id, LocalDate dateCommission, LocalTime heure, String lieu, RefDto labo,
                            List<ProfesseurRefDto> professeurs, List<RefDto> sujets) {

    public static CommissionDto from(Commission c, List<RefDto> sujets) {
        return new CommissionDto(c.getId(), c.getDateCommission(), c.getHeure(), c.getLieu(),
                new RefDto(c.getLabo().getId(), c.getLabo().getNomLaboratoire()),
                c.getProfesseurs().stream().map(ProfesseurRefDto::from).toList(), sujets);
    }
}
