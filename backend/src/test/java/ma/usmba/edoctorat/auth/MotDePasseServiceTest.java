package ma.usmba.edoctorat.auth;

import ma.usmba.edoctorat.common.BusinessException;
import ma.usmba.edoctorat.common.EmailService;
import ma.usmba.edoctorat.common.LimiteEnvois;
import ma.usmba.edoctorat.entity.AuthGroup;
import ma.usmba.edoctorat.entity.AuthUser;
import ma.usmba.edoctorat.repository.AuthUserRepository;
import ma.usmba.edoctorat.security.JwtService;
import ma.usmba.edoctorat.security.MotsDePasse;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class MotDePasseServiceTest {

    private static final String EMAIL = "sara@example.com";

    private final AuthUserRepository users = mock(AuthUserRepository.class);
    private final EmailService emails = mock(EmailService.class);
    private final JwtService jwt = new JwtService("cle-de-test-d-au-moins-32-caracteres", 30, 24);
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(4);
    private final MotDePasseService service = new MotDePasseService(
            users, jwt, new MotsDePasse(encoder), emails, new LimiteEnvois(), "https://site.test");

    @Test
    void leLienChangeLeMotDePasseUneSeuleFois() {
        AuthUser user = compte("candidat");
        service.demander(" Sara@Example.com ");
        String jeton = email().split("/candidat/perform-reset#token=")[1].split("\\s")[0];

        service.changer(jeton, "nouveau-mdp-1");
        assertTrue(encoder.matches("nouveau-mdp-1", user.getPassword()));

        assertEquals(HttpStatus.BAD_REQUEST, refus(() -> service.changer(jeton, "nouveau-mdp-2")));
        assertTrue(encoder.matches("nouveau-mdp-1", user.getPassword()));
    }

    @Test
    void leLienPartVersLAdresseDeLaBaseEtPasCelleTapee() {
        AuthUser user = compte("candidat");
        when(users.findByEmailIgnoreCase("sára@example.com")).thenReturn(Optional.of(user));   // comme MySQL
        service.demander("sára@example.com");
        assertTrue(email().contains("#token="));   // email() vérifie le destinataire EMAIL
    }

    @Test
    void lePersonnelEstEnvoyeVersGoogle() {
        compte("directeur_scolarite");
        service.demander(EMAIL);
        String texte = email();
        assertTrue(texte.contains("Google"));
        assertFalse(texte.contains("token="));
    }

    @Test
    void unEmailInconnuRecoitUnMessageSansLien() {
        service.demander(EMAIL);
        String texte = email();
        assertTrue(texte.contains("Aucun compte"));
        assertFalse(texte.contains("token="));
    }

    @Test
    void unCompteDesactiveNePeutPasChanger() {
        AuthUser user = compte("candidat");
        service.demander(EMAIL);
        String jeton = email().split("#token=")[1].split("\\s")[0];
        user.setActive(false);
        assertEquals(HttpStatus.BAD_REQUEST, refus(() -> service.changer(jeton, "nouveau-mdp-1")));
    }

    @Test
    void lesAutresJetonsSontRefuses() {
        compte("candidat");
        for (String jeton : List.of("faux", jwt.creerRefresh(EMAIL), jwt.creerAccess(EMAIL, List.of()),
                jwt.creerInscription(EMAIL, "A", "B"), jwt.creerMotDePasseOublie(EMAIL, "mauvaise-empreinte"))) {
            assertEquals(HttpStatus.BAD_REQUEST, refus(() -> service.changer(jeton, "nouveau-mdp-1")));
        }
    }

    private AuthUser compte(String groupe) {
        AuthGroup g = new AuthGroup();
        g.setName(groupe);
        AuthUser user = new AuthUser();
        user.setUsername(EMAIL);
        user.setEmail(EMAIL);
        user.setPassword(encoder.encode("ancien-mdp"));
        user.getGroups().add(g);
        when(users.findByEmailIgnoreCase(EMAIL)).thenReturn(Optional.of(user));
        when(users.findByUsername(EMAIL)).thenReturn(Optional.of(user));
        return user;
    }

    private String email() {
        ArgumentCaptor<String> texte = ArgumentCaptor.forClass(String.class);
        verify(emails).envoyer(eq(EMAIL), any(), texte.capture());
        return texte.getValue();
    }

    private static HttpStatus refus(org.junit.jupiter.api.function.Executable action) {
        return assertThrows(BusinessException.class, action).getStatus();
    }
}
