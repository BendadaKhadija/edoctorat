package ma.usmba.edoctorat.pole.dto;

import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

/** Corps de PATCH /api/update-calendrier/{id}/ */
public record CalendrierUpdateDto(@NotNull(message = "obligatoire") LocalDate dateDebut,
                                  @NotNull(message = "obligatoire") LocalDate dateFin) {
}
