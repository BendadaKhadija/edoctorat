package ma.usmba.edoctorat.commission.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

/** Corps de POST /api/commission/ et PUT /api/commission/{id}/ ; professeurs = ids de professeur_professeur. */
public record CommissionRequest(@NotNull(message = "obligatoire") LocalDate dateCommission,
                                @NotNull(message = "obligatoire") LocalTime heure,
                                @NotBlank(message = "obligatoire") String lieu,
                                @NotEmpty(message = "au moins un professeur") List<Long> professeurs,
                                // Sujets du labo examinés par cette commission (facultatif).
                                // Leur directeur et co-directeur deviennent membres automatiquement.
                                List<Long> sujets) {
}
