package ma.usmba.edoctorat.common;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Un seul email par minute pour une même demande : évite qu'on remplisse la boîte de quelqu'un.
 * Exemple de clé : "inscription:sara@example.com".
 */
@Component
public class LimiteEnvois {

    private static final Duration ATTENTE = Duration.ofMinutes(1);

    private final Map<String, Instant> derniersEnvois = new ConcurrentHashMap<>();

    /** Fait l'envoi, ou répond 429 si le précédent date de moins d'une minute. */
    public void executer(String cle, Runnable envoi) {
        Instant maintenant = Instant.now();
        derniersEnvois.values().removeIf(date -> date.isBefore(maintenant.minus(ATTENTE)));
        if (derniersEnvois.putIfAbsent(cle, maintenant) != null) {
            throw new BusinessException(HttpStatus.TOO_MANY_REQUESTS,
                    "Un email vient d'être envoyé à cette adresse. Attendez une minute avant de recommencer.");
        }
        try {
            envoi.run();
        } catch (RuntimeException e) {
            derniersEnvois.remove(cle);   // rien n'est parti : on peut réessayer tout de suite
            throw e;
        }
    }
}
