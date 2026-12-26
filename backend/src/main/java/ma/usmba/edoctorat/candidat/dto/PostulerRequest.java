package ma.usmba.edoctorat.candidat.dto;

import jakarta.validation.constraints.NotNull;

/** Corps de POST /api/candidat-postules/ : { "sujetId": 1 } */
public record PostulerRequest(@NotNull Long sujetId) {
}