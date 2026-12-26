package ma.usmba.edoctorat.professeur.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

public record ExaminerRequest(@DecimalMin("0.0") @DecimalMax("20.0") Float noteDossier,
                              @Min(0) @Max(20) Integer noteEntretien,
                              @Min(0) @Max(20) Integer noteEcrite,
                              @Size(max = 50) String langueDossier,
                              @Size(max = 50) String langueEntretien,
                              String decision,
                              Boolean valider,
                              Boolean publier) {
}
