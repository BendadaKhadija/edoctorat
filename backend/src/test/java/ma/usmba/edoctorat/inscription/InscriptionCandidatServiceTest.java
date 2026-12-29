package ma.usmba.edoctorat.inscription;

import ma.usmba.edoctorat.common.BusinessException;
import ma.usmba.edoctorat.common.EmailService;
import ma.usmba.edoctorat.common.LimiteEnvois;
import ma.usmba.edoctorat.entity.AuthGroup;
import ma.usmba.edoctorat.entity.AuthUser;
import ma.usmba.edoctorat.entity.Candidat;
import ma.usmba.edoctorat.entity.Pays;
import ma.usmba.edoctorat.inscription.dto.DemandeInscriptionRequest;
import ma.usmba.edoctorat.inscription.dto.InscriptionCandidatRequest;
import ma.usmba.edoctorat.repository.AuthGroupRepository;
import ma.usmba.edoctorat.repository.AuthUserRepository;
import ma.usmba.edoctorat.repository.CandidatRepository;
import ma.usmba.edoctorat.repository.PaysRepository;
import ma.usmba.edoctorat.security.JwtService;
import ma.usmba.edoctorat.security.MotsDePasse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.AdditionalMatchers.not;
import static org.mockito.Mockito.*;

class InscriptionCandidatServiceTest {

    private static final String EMAIL = "sara@example.com";

    private final AuthUserRepository users = mock(AuthUserRepository.class);
    private final AuthGroupRepository groupes = mock(AuthGroupRepository.class);
    private final CandidatRepository candidats = mock(CandidatRepository.class);
    private final PaysRepository pays = mock(PaysRepository.class);
    private final EmailService emails = mock(EmailService.class);
    private final JwtService jwt = new JwtService("cle-de-test-d-au-moins-32-caracteres", 30, 24);
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(4);
    private final InscriptionCandidatService service = new InscriptionCandidatService(
            users, groupes, candidats, pays, new MotsDePasse(encoder), jwt, emails, new LimiteEnvois(), "https://site.test");

    @BeforeEach
    void preparer() {
        AuthGroup candidat = new AuthGroup();
        candidat.setName("candidat");
        when(groupes.findByName("candidat")).thenReturn(Optional.of(candidat));
        when(pays.findByNom("Maroc")).thenReturn(Optional.of(new Pays()));
    }

    @Test
    void leLienRecuParEmailPermetDeCreerLeCompte() {
        service.demander(new DemandeInscriptionRequest(" Sara@Example.com ", "Alami", "Sara"));
        String jeton = jetonDuLien();
        assertEquals("Alami", service.verifier(jeton).nom());

        service.inscrire(formulaire(jeton, "motdepasse1"));

        ArgumentCaptor<AuthUser> user = ArgumentCaptor.forClass(AuthUser.class);
        ArgumentCaptor<Candidat> candidat = ArgumentCaptor.forClass(Candidat.class);
        verify(users).saveAndFlush(user.capture());
        verify(candidats).saveAndFlush(candidat.capture());
        assertEquals(EMAIL, user.getValue().getUsername());
        assertTrue(encoder.matches("motdepasse1", user.getValue().getPassword()));
        assertEquals(List.of("candidat"), user.getValue().getGroups().stream().map(AuthGroup::getName).toList());
        assertFalse(user.getValue().getStaff());
        assertEquals("R99", candidat.getValue().getCne());
    }

    @Test
    void unCompteExistantRecoitUnEmailSansLienDInscription() {
        when(users.existsByEmailIgnoreCase(EMAIL)).thenReturn(true);
        service.demander(new DemandeInscriptionRequest(EMAIL, "Alami", "Sara"));
        verify(emails).envoyer(eq(EMAIL), contains("déjà"), not(contains("token=")));
    }

    @Test
    void unSeulEmailParMinute() {
        var demande = new DemandeInscriptionRequest(EMAIL, "Alami", "Sara");
        service.demander(demande);
        assertEquals(HttpStatus.TOO_MANY_REQUESTS, refus(() -> service.demander(demande)));
    }

    @Test
    void siLEnvoiEchoueOnPeutReessayer() {
        var demande = new DemandeInscriptionRequest(EMAIL, "Alami", "Sara");
        doThrow(new BusinessException(HttpStatus.SERVICE_UNAVAILABLE, "panne")).doNothing()
                .when(emails).envoyer(any(), any(), any());
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, refus(() -> service.demander(demande)));
        assertDoesNotThrow(() -> service.demander(demande));
    }

    @Test
    void unJetonDeConnexionNePermetPasDeSInscrireEtInversement() {
        String access = jwt.creerAccess(EMAIL, List.of("ROLE_CANDIDAT"));
        assertEquals(HttpStatus.BAD_REQUEST, refus(() -> service.verifier(access)));
        assertEquals(HttpStatus.BAD_REQUEST, refus(() -> service.verifier("n'importe quoi")));
        String inscription = jwt.creerInscription(EMAIL, "Alami", "Sara");
        assertThrows(Exception.class, () -> jwt.lire(inscription, JwtService.TYPE_ACCESS));
    }

    @Test
    void leLienNeSertQuUneFois() {
        String jeton = jwt.creerInscription(EMAIL, "Alami", "Sara");
        when(users.existsByEmailIgnoreCase(EMAIL)).thenReturn(true);
        assertEquals(HttpStatus.CONFLICT, refus(() -> service.inscrire(formulaire(jeton, "motdepasse1"))));
        verify(users, never()).saveAndFlush(any());
    }

    @Test
    void cneDejaPrisOuMotDePasseTropLongSontRefuses() {
        String jeton = jwt.creerInscription(EMAIL, "Alami", "Sara");
        assertEquals(HttpStatus.BAD_REQUEST, refus(() -> service.inscrire(formulaire(jeton, "é".repeat(40)))));
        when(candidats.existsByCne("R99")).thenReturn(true);
        assertEquals(HttpStatus.CONFLICT, refus(() -> service.inscrire(formulaire(jeton, "motdepasse1"))));
        verify(users, never()).saveAndFlush(any());
    }

    private String jetonDuLien() {
        ArgumentCaptor<String> texte = ArgumentCaptor.forClass(String.class);
        verify(emails).envoyer(eq(EMAIL), any(), texte.capture());
        String debut = "https://site.test/candidat/register#token=";
        assertTrue(texte.getValue().contains(debut));
        return texte.getValue().split(debut)[1].split("\\s")[0];
    }

    private static HttpStatus refus(org.junit.jupiter.api.function.Executable action) {
        return assertThrows(BusinessException.class, action).getStatus();
    }

    private static InscriptionCandidatRequest formulaire(String jeton, String motDePasse) {
        return new InscriptionCandidatRequest(jeton, motDePasse, " r99 ", "cd1", "Maroc", null, null,
                "1 rue Test", "F", "Fès", null, "Fès", LocalDate.of(2000, 1, 1), "0600000000");
    }
}
