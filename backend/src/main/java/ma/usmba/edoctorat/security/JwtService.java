package ma.usmba.edoctorat.security;

import com.nimbusds.jose.jwk.source.ImmutableSecret;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.BadJwtException;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.List;

/**
 * Crée et vérifie les jetons JWT (signés en HS256 avec app.jwt.secret).
 *
 * Deux sortes de jetons, comme l'ancien backend Django :
 *  - access  : court (30 min), envoyé à chaque appel dans "Authorization: Bearer ..." ;
 *              il contient le username (sub) et les rôles (roles) ;
 *  - refresh : long (24 h), sert seulement à obtenir un nouvel access sur /api/token/refresh/.
 */
@Service
public class JwtService {

    public static final String TYPE_ACCESS = "access";
    public static final String TYPE_REFRESH = "refresh";
    /** Lien reçu par email : prouve que l'adresse appartient au candidat. Ne donne aucun accès. */
    public static final String TYPE_INSCRIPTION = "inscription";
    /** Lien « mot de passe oublié ». Ne donne aucun accès non plus. */
    public static final String TYPE_MOT_DE_PASSE = "mot-de-passe";
    private static final Duration DUREE_LIEN = Duration.ofHours(1);

    private static final Logger log = LoggerFactory.getLogger(JwtService.class);

    private final JwtEncoder encoder;
    private final JwtDecoder decoder;
    private final Duration dureeAccess;
    private final Duration dureeRefresh;

    public JwtService(@Value("${app.jwt.secret:}") String secret,
                      @Value("${app.jwt.access-minutes:30}") long accessMinutes,
                      @Value("${app.jwt.refresh-hours:24}") long refreshHours) {
        SecretKey cle = creerCle(secret);
        this.encoder = new NimbusJwtEncoder(new ImmutableSecret<>(cle));
        // Le décodeur vérifie la signature ET la date d'expiration (exp).
        this.decoder = NimbusJwtDecoder.withSecretKey(cle).macAlgorithm(MacAlgorithm.HS256).build();
        this.dureeAccess = Duration.ofMinutes(accessMinutes);
        this.dureeRefresh = Duration.ofHours(refreshHours);
    }

    /** Jeton d'accès : qui est l'utilisateur (sub) et ce qu'il peut faire (roles). */
    public String creerAccess(String username, List<String> roles) {
        Instant maintenant = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer("edoctorat")
                .subject(username)
                .issuedAt(maintenant)
                .expiresAt(maintenant.plus(dureeAccess))
                .claim("type", TYPE_ACCESS)
                .claim("roles", roles)
                .build();
        return signer(claims);
    }

    /** Jeton de rafraîchissement : seulement le username, les rôles seront relus en base. */
    public String creerRefresh(String username) {
        Instant maintenant = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer("edoctorat")
                .subject(username)
                .issuedAt(maintenant)
                .expiresAt(maintenant.plus(dureeRefresh))
                .claim("type", TYPE_REFRESH)
                .build();
        return signer(claims);
    }

    /** Jeton du lien de confirmation envoyé par email. */
    public String creerInscription(String email, String nom, String prenom) {
        Instant maintenant = Instant.now();
        return signer(JwtClaimsSet.builder()
                .issuer("edoctorat")
                .subject(email)
                .issuedAt(maintenant)
                .expiresAt(maintenant.plus(DUREE_LIEN))
                .claim("type", TYPE_INSCRIPTION)
                .claim("nom", nom)
                .claim("prenom", prenom)
                .build());
    }

    /** Jeton du lien « mot de passe oublié » ; empreinte : voir MotDePasseService. */
    public String creerMotDePasseOublie(String username, String empreinte) {
        Instant maintenant = Instant.now();
        return signer(JwtClaimsSet.builder()
                .issuer("edoctorat")
                .subject(username)
                .issuedAt(maintenant)
                .expiresAt(maintenant.plus(DUREE_LIEN))
                .claim("type", TYPE_MOT_DE_PASSE)
                .claim("empreinte", empreinte)
                .build());
    }

    /**
     * Vérifie un jeton et renvoie son contenu.
     * Lance JwtException si la signature est fausse, si le jeton est expiré
     * ou si ce n'est pas le bon type (un refresh ne doit pas servir d'access).
     */
    public Jwt lire(String jeton, String typeAttendu) {
        Jwt jwt = decoder.decode(jeton);
        if (!typeAttendu.equals(jwt.getClaimAsString("type"))) {
            throw new BadJwtException("Type de jeton incorrect");
        }
        return jwt;
    }

    private String signer(JwtClaimsSet claims) {
        JwsHeader entete = JwsHeader.with(MacAlgorithm.HS256).build();
        return encoder.encode(JwtEncoderParameters.from(entete, claims)).getTokenValue();
    }

    /** La clé secrète vient de application-local.properties (jamais dans Git). */
    private static SecretKey creerCle(String secret) {
        if (secret == null || secret.isBlank()) {
            // Pratique pour l'équipe : le backend démarre même sans secret configuré.
            log.warn("app.jwt.secret absent : clé aléatoire utilisée, les jetons seront invalides après redémarrage.");
            byte[] aleatoire = new byte[32];
            new SecureRandom().nextBytes(aleatoire);
            return new SecretKeySpec(aleatoire, "HmacSHA256");
        }
        byte[] octets = secret.getBytes(StandardCharsets.UTF_8);
        if (octets.length < 32) {
            throw new IllegalStateException("app.jwt.secret doit contenir au moins 32 caractères (HS256)");
        }
        return new SecretKeySpec(octets, "HmacSHA256");
    }
}
