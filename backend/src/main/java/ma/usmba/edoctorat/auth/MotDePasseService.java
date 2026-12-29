package ma.usmba.edoctorat.auth;

import ma.usmba.edoctorat.common.BusinessException;
import ma.usmba.edoctorat.common.EmailService;
import ma.usmba.edoctorat.common.LimiteEnvois;
import ma.usmba.edoctorat.entity.AuthUser;
import ma.usmba.edoctorat.repository.AuthUserRepository;
import ma.usmba.edoctorat.security.JwtService;
import ma.usmba.edoctorat.security.MotsDePasse;
import ma.usmba.edoctorat.security.Roles;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.Locale;

/**
 * Mot de passe oublié : un lien par email (jeton JWT, 1 heure), puis le nouveau mot de passe.
 *
 * Le lien ne sert qu'une fois : le jeton contient une empreinte du mot de passe actuel.
 * Dès que le mot de passe change, l'empreinte n'est plus la bonne et le lien est refusé.
 */
@Service
public class MotDePasseService {

    private final AuthUserRepository users;
    private final JwtService jwtService;
    private final MotsDePasse motsDePasse;
    private final EmailService emails;
    private final LimiteEnvois limite;
    private final String frontendUrl;

    public MotDePasseService(AuthUserRepository users, JwtService jwtService, MotsDePasse motsDePasse,
                             EmailService emails, LimiteEnvois limite,
                             @Value("${app.frontend-url:http://localhost:5173}") String frontendUrl) {
        this.users = users;
        this.jwtService = jwtService;
        this.motsDePasse = motsDePasse;
        this.emails = emails;
        this.limite = limite;
        this.frontendUrl = frontendUrl;
    }

    /** Un email part dans tous les cas : la réponse ne dit pas si le compte existe. */
    @Transactional(readOnly = true)
    public void demander(String adresse) {
        String email = adresse.trim().toLowerCase(Locale.ROOT);
        limite.executer("mot-de-passe:" + email, () -> {
            AuthUser user = users.findByEmailIgnoreCase(email).orElse(null);
            // MySQL confond "sára@..." et "sara@..." : on écrit à l'adresse de la base, jamais à celle tapée.
            String destinataire = user == null ? email : user.getEmail();
            emails.envoyer(destinataire, "eDoctorat : mot de passe oublié", texte(user));
        });
    }

    @Transactional
    public void changer(String jeton, String motDePasse) {
        Jwt jwt;
        try {
            jwt = jwtService.lire(jeton, JwtService.TYPE_MOT_DE_PASSE);
        } catch (JwtException e) {
            throw lienInvalide();
        }
        AuthUser user = users.findByUsername(jwt.getSubject())
                .filter(MotDePasseService::aUnMotDePasse)
                .filter(u -> empreinte(u).equals(jwt.getClaimAsString("empreinte")))
                .orElseThrow(MotDePasseService::lienInvalide);
        user.setPassword(motsDePasse.hacher(motDePasse));
    }

    private String texte(AuthUser user) {
        String corps;
        if (user == null) {
            corps = """
                    Aucun compte eDoctorat n'existe avec cet email.
                    Pour en créer un : %s/candidat/pre-register

                    لا يوجد أي حساب بهذا البريد الإلكتروني. يمكنك إنشاء حساب عبر الرابط أعلاه.
                    """.formatted(frontendUrl);
        } else if (!aUnMotDePasse(user)) {
            corps = """
                    Votre compte n'a pas de mot de passe à changer.
                    Le personnel de l'université se connecte avec Google : %s/connexion

                    يسجل موظفو الجامعة الدخول عبر Google من خلال الرابط أعلاه.
                    """.formatted(frontendUrl);
        } else {
            String jeton = jwtService.creerMotDePasseOublie(user.getUsername(), empreinte(user));
            corps = """
                    Pour choisir un nouveau mot de passe, ouvrez ce lien (valable 1 heure, une seule fois) :
                    %s/candidat/perform-reset#token=%s

                    لاختيار كلمة مرور جديدة، افتح الرابط أعلاه (صالح لمدة ساعة واحدة ولمرة واحدة).
                    """.formatted(frontendUrl, jeton);
        }
        return "Bonjour,\n\n" + corps + "\nSi vous n'avez rien demandé, ignorez ce message.\n";
    }

    /** Seuls les candidats actifs ont un mot de passe ; le personnel passe par Google. */
    private static boolean aUnMotDePasse(AuthUser user) {
        return Boolean.TRUE.equals(user.getActive()) && Roles.de(user).contains(Roles.CANDIDAT);
    }

    private static String empreinte(AuthUser user) {
        try {
            byte[] sha = MessageDigest.getInstance("SHA-256")
                    .digest(user.getPassword().getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(sha, 0, 16);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);   // SHA-256 existe toujours en Java
        }
    }

    private static BusinessException lienInvalide() {
        return new BusinessException("Ce lien est invalide, expiré ou déjà utilisé. Refaites une demande.");
    }
}
