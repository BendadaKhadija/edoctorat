package ma.usmba.edoctorat.common;

import java.util.Map;

/** Format commun des erreurs : {status, message, errors}. */
public record ApiError(int status, String message, Map<String, String> errors) {

    public ApiError(int status, String message) {
        this(status, message, Map.of());
    }
}
