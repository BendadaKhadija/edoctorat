package ma.usmba.edoctorat.common;

import org.springframework.http.HttpStatus;

/**
 * Règle métier non respectée (période fermée, maximum de sujets atteint, email déjà utilisé...).
 * Par défaut 400 ; on peut choisir un autre statut (ex. HttpStatus.CONFLICT pour un doublon).
 */
public class BusinessException extends RuntimeException {

    private final HttpStatus status;

    public BusinessException(String message) {
        this(HttpStatus.BAD_REQUEST, message);
    }

    public BusinessException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
