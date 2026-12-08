package ma.usmba.edoctorat.publics.dto;

import ma.usmba.edoctorat.entity.Calendrier;

import java.time.LocalDate;

public record CalendrierDto(Integer id, String action, LocalDate dateDebut, LocalDate dateFin, String pour) {

    public static CalendrierDto from(Calendrier c) {
        return new CalendrierDto(c.getId(), c.getAction(), c.getDateDebut(), c.getDateFin(), c.getPour());
    }
}
