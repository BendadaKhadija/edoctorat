package ma.usmba.edoctorat.auth.dto;

import jakarta.validation.constraints.NotBlank;

/** Corps de POST /api/token/refresh/. */
public record RefreshRequest(@NotBlank(message = "obligatoire") String refresh) {
}
