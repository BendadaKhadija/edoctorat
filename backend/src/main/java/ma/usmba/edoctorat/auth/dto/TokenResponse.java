package ma.usmba.edoctorat.auth.dto;

/** Réponse de POST /api/token/ : {access, refresh}. */
public record TokenResponse(String access, String refresh) {
}
