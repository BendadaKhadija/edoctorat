package ma.usmba.edoctorat.pole.dto;

import ma.usmba.edoctorat.entity.DecisionConseil;

import java.time.LocalDate;
import java.time.LocalDateTime;

/** Une décision du conseil, telle que la liste du pôle l'affiche. */
public record DecisionConseilDto(Long id, LocalDate dateConseil, String reference, String liste,
                                 String observation, LocalDateTime dateSaisie) {

    public static DecisionConseilDto from(DecisionConseil d) {
        return new DecisionConseilDto(d.getId(), d.getDateConseil(), d.getReference(), d.getListe(),
                d.getObservation(), d.getDateSaisie());
    }
}
