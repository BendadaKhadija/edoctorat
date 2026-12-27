package ma.usmba.edoctorat.security;

import ma.usmba.edoctorat.common.BusinessException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;

/** Hache un nouveau mot de passe (inscription et mot de passe oublié). */
@Component
public class MotsDePasse {

    private static final int OCTETS_MAX_BCRYPT = 72;

    private final PasswordEncoder passwordEncoder;

    public MotsDePasse(PasswordEncoder passwordEncoder) {
        this.passwordEncoder = passwordEncoder;
    }

    public String hacher(String motDePasse) {
        if (motDePasse.getBytes(StandardCharsets.UTF_8).length > OCTETS_MAX_BCRYPT) {
            throw new BusinessException("Mot de passe trop long (72 caractères au maximum).");
        }
        return passwordEncoder.encode(motDePasse);
    }
}
