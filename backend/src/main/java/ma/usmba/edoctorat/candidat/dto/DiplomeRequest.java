package ma.usmba.edoctorat.candidat.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;

/** Formulaire d ajout / modification d un diplome (multipart/form-data). */
public record DiplomeRequest(
        @NotBlank String intitule,
        @NotBlank String type,
        @NotNull @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateCommission,
        @NotBlank String mention,
        @NotBlank String pays,
        @NotBlank String etablissement,
        String specialite,
        @NotBlank String ville,
        @NotBlank String province,
        @NotNull @DecimalMin("0.0") @DecimalMax("20.0") Double moyenGenerale) {
}