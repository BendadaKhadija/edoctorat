package ma.usmba.edoctorat.auth.dto;

/** Réponse de POST /api/token/refresh/ : {access}. */
public record AccessTokenResponse(String access) {
}
