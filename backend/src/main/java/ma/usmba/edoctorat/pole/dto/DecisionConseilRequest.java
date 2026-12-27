package ma.usmba.edoctorat.pole.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

/** Corps de POST /api/add-decision-conseil/ */
public record DecisionConseilRequest(
        @NotNull(message = "obligatoire") LocalDate dateConseil,
        @NotBlank(message = "obligatoire") @Size(max = 100, message = "100 caractères maximum") String reference,
        @NotBlank(message = "obligatoire") @Pattern(regexp = "LP|LA", message = "LP ou LA") String liste,
        String observation) {
}
