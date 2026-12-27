package ma.usmba.edoctorat.common;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

/**
 * Envoie les emails (texte simple).
 *
 * Sans spring.mail.host dans application-local.properties :
 *  - en développement, l'email est écrit dans la console du backend (on y copie le lien) ;
 *  - sinon (démo, production), on répond 503 : jamais de lien secret dans les logs.
 */
@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;   // null si aucun serveur d'email n'est configuré
    private final String expediteur;
    private final boolean devMode;

    public EmailService(ObjectProvider<JavaMailSender> mailSender,
                        @Value("${app.mail.from:${spring.mail.username:}}") String expediteur,
                        @Value("${app.security.dev-mode:false}") boolean devMode) {
        this.mailSender = mailSender.getIfAvailable();
        this.expediteur = expediteur;
        this.devMode = devMode;
    }

    public void envoyer(String destinataire, String sujet, String texte) {
        if (mailSender == null) {
            if (!devMode) {
                log.error("Aucun serveur d'email configuré (spring.mail.host)");
                throw indisponible();
            }
            log.info("Email non envoyé (pas de spring.mail.host)\nÀ : {}\nSujet : {}\n\n{}", destinataire, sujet, texte);
            return;
        }
        SimpleMailMessage message = new SimpleMailMessage();
        if (!expediteur.isBlank()) {
            message.setFrom(expediteur);
        }
        message.setTo(destinataire);
        message.setSubject(sujet);
        message.setText(texte);
        try {
            mailSender.send(message);
        } catch (MailException e) {
            log.error("Envoi d'email impossible : {}", e.getMessage());
            throw indisponible();
        }
    }

    private static BusinessException indisponible() {
        return new BusinessException(HttpStatus.SERVICE_UNAVAILABLE, "L'email n'a pas pu être envoyé, réessayez plus tard.");
    }
}
