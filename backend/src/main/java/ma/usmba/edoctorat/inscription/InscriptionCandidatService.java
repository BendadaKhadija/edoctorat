package ma.usmba.edoctorat.inscription;

import ma.usmba.edoctorat.common.BusinessException;
import ma.usmba.edoctorat.common.EmailService;
import ma.usmba.edoctorat.entity.AuthGroup;
import ma.usmba.edoctorat.entity.AuthUser;
import ma.usmba.edoctorat.entity.Candidat;
import ma.usmba.edoctorat.entity.Pays;
import ma.usmba.edoctorat.inscription.dto.DemandeInscriptionRequest;
import ma.usmba.edoctorat.inscription.dto.InscriptionCandidatRequest;
import ma.usmba.edoctorat.inscription.dto.PreInscriptionDto;
import ma.usmba.edoctorat.repository.AuthGroupRepository;
import ma.usmba.edoctorat.repository.AuthUserRepository;
import ma.usmba.edoctorat.repository.CandidatRepository;
import ma.usmba.edoctorat.repository.PaysRepository;
import ma.usmba.edoctorat.security.JwtService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Inscription d'un candidat en 3 étapes :
 *  1. demander  : il donne son email, on lui envoie un lien avec un jeton signé (JWT, 1 heure) ;
 *  2. verifier  : il ouvre le lien, donc l'email est bien le sien ;
 *  3. inscrire  : il remplit le formulaire, on crée auth_user + candidat_candidat.
 * Rien n'est enregistré en base avant l'étape 3.
 */
@Service
public class InscriptionCandidatService {

    private static final Duration ATTENTE_ENTRE_EMAILS = Duration.ofMinutes(1);
    private static final int OCTETS_MAX_BCRYPT = 72;

    private final AuthUserRepository users;
    private final AuthGroupRepository groupes;
    private final CandidatRepository candidats;
    private final PaysRepository paysRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final EmailService emails;
    private final String frontendUrl;

    /** Dernier envoi par adresse : évite qu'on remplisse la boîte de quelqu'un. */
    private final Map<String, Instant> derniersEnvois = new ConcurrentHashMap<>();

    public InscriptionCandidatService(AuthUserRepository users, AuthGroupRepository groupes,
                                      CandidatRepository candidats, PaysRepository paysRepository,
                                      PasswordEncoder passwordEncoder, JwtService jwtService, EmailService emails,
                                      @Value("${app.frontend-url:http://localhost:5173}") String frontendUrl) {
        this.users = users;
        this.groupes = groupes;
        this.candidats = candidats;
        this.paysRepository = paysRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.emails = emails;
        this.frontendUrl = frontendUrl;
    }

    /**
     * Étape 1. Si un compte existe déjà, la réponse est la même et c'est l'email qui le dit :
     * un inconnu ne peut donc pas savoir qui est inscrit.
     */
    public void demander(DemandeInscriptionRequest r) {
        String email = normaliser(r.email());
        reserverEnvoi(email);
        try {
            if (users.existsByEmailIgnoreCase(email)) {
                emails.envoyer(email, "eDoctorat : vous avez déjà un compte", """
                        Bonjour,

                        Une inscription a été demandée avec cet email, mais vous avez déjà un compte eDoctorat.
                        Connectez-vous ici : %s/connexion

                        لديك حساب في منصة eDoctorat. يمكنك تسجيل الدخول عبر الرابط أعلاه.

                        Si vous n'avez rien demandé, ignorez ce message.
                        """.formatted(frontendUrl));
                return;
            }
            String jeton = jwtService.creerInscription(email, r.nom().trim(), r.prenom().trim());
            // Jeton après le # : le navigateur ne l'envoie à aucun serveur (donc pas dans les logs).
            emails.envoyer(email, "eDoctorat : confirmez votre email", """
                    Bonjour %s %s,

                    Pour continuer votre inscription sur eDoctorat, ouvrez ce lien (valable 1 heure) :
                    %s/candidat/register#token=%s

                    لإتمام تسجيلك في منصة eDoctorat، افتح الرابط أعلاه (صالح لمدة ساعة واحدة).

                    Si vous n'avez rien demandé, ignorez ce message.
                    """.formatted(r.prenom().trim(), r.nom().trim(), frontendUrl, jeton));
        } catch (RuntimeException e) {
            derniersEnvois.remove(email);   // rien n'est parti : il peut réessayer tout de suite
            throw e;
        }
    }

    /** Étape 2. */
    public PreInscriptionDto verifier(String jeton) {
        PreInscriptionDto pre;
        try {
            Jwt jwt = jwtService.lire(jeton, JwtService.TYPE_INSCRIPTION);
            pre = new PreInscriptionDto(jwt.getClaimAsString("nom"), jwt.getClaimAsString("prenom"), jwt.getSubject());
        } catch (JwtException e) {
            throw new BusinessException("Ce lien est invalide ou expiré. Refaites une demande d'inscription.");
        }
        if (users.existsByEmailIgnoreCase(pre.email())) {
            throw compteExistant();    // le lien a déjà servi
        }
        return pre;
    }

    /** Étape 3. */
    @Transactional
    public void inscrire(InscriptionCandidatRequest r) {
        PreInscriptionDto pre = verifier(r.token());
        if (r.password().getBytes(StandardCharsets.UTF_8).length > OCTETS_MAX_BCRYPT) {
            throw new BusinessException("Mot de passe trop long (72 caractères au maximum).");
        }
        String cne = r.cne().trim().toUpperCase(Locale.ROOT);
        if (candidats.existsByCne(cne)) {
            throw new BusinessException(HttpStatus.CONFLICT, "Ce CNE est déjà utilisé par un autre candidat.");
        }
        Pays pays = paysRepository.findByNom(r.pays())
                .orElseThrow(() -> new BusinessException("Pays inconnu : " + r.pays()));
        AuthGroup groupe = groupes.findByName("candidat")
                .orElseThrow(() -> new IllegalStateException("Le groupe candidat manque dans auth_group"));

        AuthUser user = new AuthUser();
        user.setUsername(pre.email());
        user.setEmail(pre.email());
        user.setLastName(pre.nom());
        user.setFirstName(pre.prenom());
        user.setPassword(passwordEncoder.encode(r.password()));
        user.setDateJoined(LocalDateTime.now());
        user.getGroups().add(groupe);

        Candidat c = new Candidat();
        c.setUser(user);
        c.setCne(cne);
        c.setCin(r.cin().trim().toUpperCase(Locale.ROOT));
        c.setPays(pays);
        c.setNomCandidatAr(r.nomCandidatAr());
        c.setPrenomCandidatAr(r.prenomCandidatAr());
        c.setAdresse(r.adresse().trim());
        c.setSexe(r.sexe());
        c.setVilleDeNaissance(r.villeDeNaissance().trim());
        c.setVilleDeNaissanceAr(r.villeDeNaissanceAr());
        c.setVille(r.ville().trim());
        c.setDateDeNaissance(r.dateDeNaissance());
        c.setTelCandidat(r.telCandidat().trim());
        c.setEtatDossier(0);

        try {
            users.saveAndFlush(user);
            candidats.saveAndFlush(c);
        } catch (DataIntegrityViolationException e) {
            // Deux inscriptions au même instant : la base (clés uniques) n'en garde qu'une.
            throw compteExistant();
        }
    }

    @Transactional(readOnly = true)
    public List<String> pays() {
        return paysRepository.findAll().stream().map(Pays::getNom).toList();
    }

    private void reserverEnvoi(String email) {
        Instant maintenant = Instant.now();
        Instant limite = maintenant.minus(ATTENTE_ENTRE_EMAILS);
        derniersEnvois.values().removeIf(envoi -> envoi.isBefore(limite));
        if (derniersEnvois.putIfAbsent(email, maintenant) != null) {
            throw new BusinessException(HttpStatus.TOO_MANY_REQUESTS,
                    "Un email vient d'être envoyé à cette adresse. Attendez une minute avant de recommencer.");
        }
    }

    private static BusinessException compteExistant() {
        return new BusinessException(HttpStatus.CONFLICT, "Un compte existe déjà avec ces informations. Connectez-vous.");
    }

    private static String normaliser(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
