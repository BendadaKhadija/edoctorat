package ma.usmba.edoctorat.professeur.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record SujetRequest(@NotBlank String titre,
                           String description,
                           @NotNull Long formationDoctoraleId,
                           Long coDirecteurId,
                           Long professeurId,
                           Boolean publier) {
}
