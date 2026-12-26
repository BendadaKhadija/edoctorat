package ma.usmba.edoctorat.professeur.dto;

import jakarta.validation.constraints.NotNull;

import java.util.List;

public record SelectionRequest(@NotNull List<Long> candidatIds) {
}
