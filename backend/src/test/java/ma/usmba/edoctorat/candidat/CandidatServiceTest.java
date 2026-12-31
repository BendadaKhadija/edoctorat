package ma.usmba.edoctorat.candidat;

import ma.usmba.edoctorat.candidat.dto.DiplomeRequest;
import ma.usmba.edoctorat.candidat.dto.PostulerRequest;
import ma.usmba.edoctorat.common.BusinessException;
import ma.usmba.edoctorat.common.Decision;
import ma.usmba.edoctorat.common.FileStorageService;
import ma.usmba.edoctorat.common.ResourceNotFoundException;
import ma.usmba.edoctorat.entity.Calendrier;
import ma.usmba.edoctorat.entity.Candidat;
import ma.usmba.edoctorat.entity.Diplome;
import ma.usmba.edoctorat.entity.Examiner;
import ma.usmba.edoctorat.entity.Inscription;
import ma.usmba.edoctorat.entity.Postuler;
import ma.usmba.edoctorat.entity.Sujet;
import ma.usmba.edoctorat.repository.CalendrierRepository;
import ma.usmba.edoctorat.repository.CandidatRepository;
import ma.usmba.edoctorat.repository.DiplomeRepository;
import ma.usmba.edoctorat.repository.ExaminerRepository;
import ma.usmba.edoctorat.repository.InscriptionRepository;
import ma.usmba.edoctorat.repository.NotificationRepository;
import ma.usmba.edoctorat.repository.PaysRepository;
import ma.usmba.edoctorat.repository.PostulerRepository;
import ma.usmba.edoctorat.repository.SujetRepository;
import ma.usmba.edoctorat.security.CurrentUserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Les regles metier de l'espace candidat, celles que le professeur a dictees.
 * Les depots sont simules (Mockito) : aucun acces a MySQL, les tests sont rapides.
 */
class CandidatServiceTest {

    private static final Long MON_ID = 5L;
    private static final Long SUJET_ID = 42L;

    private final CurrentUserService utilisateurCourant = mock(CurrentUserService.class);
    private final SujetRepository sujets = mock(SujetRepository.class);
    private final DiplomeRepository diplomes = mock(DiplomeRepository.class);
    private final PostulerRepository candidatures = mock(PostulerRepository.class);
    private final CalendrierRepository calendriers = mock(CalendrierRepository.class);
    private final InscriptionRepository inscriptions = mock(InscriptionRepository.class);
    private final ExaminerRepository examens = mock(ExaminerRepository.class);

    private final NotificationRepository notifications = mock(NotificationRepository.class);

    private CandidatService service;
    private Candidat moi;
    private Sujet sujet;

    @BeforeEach
    void preparer() {
        service = new CandidatService(utilisateurCourant, sujets, diplomes, candidatures,
                notifications, calendriers, mock(FileStorageService.class),
                inscriptions, examens, mock(PaysRepository.class), mock(CandidatRepository.class));
        // Le maximum vient de application.properties (@Value) : en test on le pose a la main.
        ReflectionTestUtils.setField(service, "maxSujetPostuler", 3);

        moi = new Candidat();
        moi.setId(MON_ID);
        when(utilisateurCourant.getCurrentCandidat()).thenReturn(moi);

        sujet = new Sujet();
        sujet.setId(SUJET_ID);
        sujet.setTitre("Securite des applications web");
        sujet.setPublier(true);
        when(sujets.findById(SUJET_ID)).thenReturn(Optional.of(sujet));

        periodeDeCandidature(LocalDate.now().minusDays(10), LocalDate.now().plusDays(10));
    }

    /** Pose une seule ligne de calendrier "Candidature aux sujets" pour les candidats. */
    private void periodeDeCandidature(LocalDate debut, LocalDate fin) {
        Calendrier etape = new Calendrier();
        etape.setAction("Candidature aux sujets");
        etape.setPour("candidat");
        etape.setDateDebut(debut);
        etape.setDateFin(fin);
        when(calendriers.findAll()).thenReturn(List.of(etape));
    }

    // ------------------------------------------------------------------ postuler

    @Test
    void postuler_enregistre_la_candidature_quand_tout_va_bien() {
        when(candidatures.existsByCandidatIdAndSujetId(MON_ID, SUJET_ID)).thenReturn(false);
        when(candidatures.countByCandidatId(MON_ID)).thenReturn(1L);
        when(candidatures.save(any(Postuler.class))).thenAnswer(i -> i.getArgument(0));

        var resultat = service.postuler(new PostulerRequest(SUJET_ID));

        assertEquals(SUJET_ID, resultat.sujet().id());
        verify(candidatures).save(any(Postuler.class));
    }

    @Test
    void postuler_refuse_au_dela_de_trois_sujets() {
        when(candidatures.countByCandidatId(MON_ID)).thenReturn(3L);

        var erreur = assertThrows(BusinessException.class,
                () -> service.postuler(new PostulerRequest(SUJET_ID)));

        assertEquals("Vous ne pouvez pas postuler a plus de 3 sujets.", erreur.getMessage());
        verify(candidatures, never()).save(any());
    }

    @Test
    void postuler_refuse_deux_fois_le_meme_sujet() {
        when(candidatures.existsByCandidatIdAndSujetId(MON_ID, SUJET_ID)).thenReturn(true);

        var erreur = assertThrows(BusinessException.class,
                () -> service.postuler(new PostulerRequest(SUJET_ID)));

        assertEquals(HttpStatus.CONFLICT, erreur.getStatus());
        verify(candidatures, never()).save(any());
    }

    @Test
    void postuler_refuse_un_sujet_non_publie() {
        sujet.setPublier(false);

        var erreur = assertThrows(BusinessException.class,
                () -> service.postuler(new PostulerRequest(SUJET_ID)));

        assertEquals("Ce sujet n est pas publie.", erreur.getMessage());
    }

    @Test
    void postuler_refuse_hors_periode_de_candidature() {
        periodeDeCandidature(LocalDate.now().minusDays(30), LocalDate.now().minusDays(20));

        var erreur = assertThrows(BusinessException.class,
                () -> service.postuler(new PostulerRequest(SUJET_ID)));

        assertEquals("La periode de candidature est fermee.", erreur.getMessage());
    }

    // ------------------------------------------------------- retirer sa candidature

    @Test
    void retirer_refuse_la_candidature_d_un_autre_candidat() {
        Candidat autre = new Candidat();
        autre.setId(99L);
        Postuler laSienne = new Postuler();
        laSienne.setId(7L);
        laSienne.setCandidat(autre);
        laSienne.setSujet(sujet);
        when(candidatures.findById(7L)).thenReturn(Optional.of(laSienne));

        var erreur = assertThrows(BusinessException.class, () -> service.retirerCandidature(7L));

        assertEquals(HttpStatus.FORBIDDEN, erreur.getStatus());
        verify(candidatures, never()).delete(any());
    }

    // ------------------------------------------------------------------- diplomes

    @Test
    void ajouter_refuse_un_deuxieme_diplome_du_meme_type() {
        Diplome licence = new Diplome();
        licence.setType("LICENCE");
        when(diplomes.findByCandidatId(MON_ID)).thenReturn(List.of(licence));

        var erreur = assertThrows(BusinessException.class,
                () -> service.ajouterDiplome(unDiplome("LICENCE"), null, null));

        assertEquals(HttpStatus.CONFLICT, erreur.getStatus());
        assertEquals("Vous avez deja enregistre un diplome de type LICENCE.", erreur.getMessage());
        verify(diplomes, never()).save(any());
    }

    @Test
    void ajouter_accepte_un_type_different() {
        Diplome licence = new Diplome();
        licence.setType("LICENCE");
        when(diplomes.findByCandidatId(MON_ID)).thenReturn(List.of(licence));
        when(diplomes.save(any(Diplome.class))).thenAnswer(i -> i.getArgument(0));

        var resultat = service.ajouterDiplome(unDiplome("MASTER"), null, null);

        assertEquals("MASTER", resultat.type());
        verify(diplomes).save(any(Diplome.class));
    }

    @Test
    void supprimer_refuse_le_diplome_d_un_autre_candidat() {
        Candidat autre = new Candidat();
        autre.setId(99L);
        Diplome sien = new Diplome();
        sien.setId(3L);
        sien.setCandidat(autre);
        when(diplomes.findById(3L)).thenReturn(Optional.of(sien));

        var erreur = assertThrows(BusinessException.class, () -> service.supprimerDiplome(3L));

        assertEquals(HttpStatus.FORBIDDEN, erreur.getStatus());
        verify(diplomes, never()).delete(any());
    }

    // ----------------------------------------------------------------- inscription

    @Test
    void inscription_libere_les_autres_candidatures() {
        admisSurLeSujet();
        Sujet autreSujet = new Sujet();
        autreSujet.setId(77L);
        Postuler surLAutre = new Postuler();
        surLAutre.setSujet(autreSujet);
        Postuler surCeluiCi = new Postuler();
        surCeluiCi.setSujet(sujet);
        when(candidatures.findByCandidatId(MON_ID)).thenReturn(List.of(surLAutre, surCeluiCi));
        when(inscriptions.save(any(Inscription.class))).thenAnswer(i -> i.getArgument(0));

        service.sInscrire(SUJET_ID);

        // Seule la candidature sur un AUTRE sujet est retiree : la place se libere.
        verify(candidatures).deleteAll(List.of(surLAutre));
    }

    @Test
    void inscription_refusee_si_deja_inscrit_ailleurs() {
        when(inscriptions.findByCandidatId(MON_ID)).thenReturn(List.of(new Inscription()));

        var erreur = assertThrows(BusinessException.class, () -> service.sInscrire(SUJET_ID));

        assertEquals(HttpStatus.CONFLICT, erreur.getStatus());
        assertEquals("Vous etes deja inscrit sur un sujet.", erreur.getMessage());
        verify(inscriptions, never()).save(any());
    }

    @Test
    void inscription_refusee_si_le_resultat_n_est_pas_publie() {
        Examiner admission = uneAdmission(Decision.LISTE_PRINCIPALE, true, false);
        when(examens.findFirstByCandidatIdAndSujetId(MON_ID, SUJET_ID)).thenReturn(Optional.of(admission));

        var erreur = assertThrows(BusinessException.class, () -> service.sInscrire(SUJET_ID));

        assertEquals(HttpStatus.FORBIDDEN, erreur.getStatus());
        verify(inscriptions, never()).save(any());
    }

    @Test
    void inscription_refusee_en_liste_d_attente() {
        Examiner admission = uneAdmission(Decision.LISTE_ATTENTE, true, true);
        when(examens.findFirstByCandidatIdAndSujetId(MON_ID, SUJET_ID)).thenReturn(Optional.of(admission));

        var erreur = assertThrows(BusinessException.class, () -> service.sInscrire(SUJET_ID));

        assertEquals("Vous n etes pas admis en liste principale sur ce sujet.", erreur.getMessage());
    }

    @Test
    void inscription_refusee_si_le_sujet_est_deja_pourvu() {
        admisSurLeSujet();
        when(inscriptions.existsBySujetId(SUJET_ID)).thenReturn(true);

        var erreur = assertThrows(BusinessException.class, () -> service.sInscrire(SUJET_ID));

        assertEquals(HttpStatus.CONFLICT, erreur.getStatus());
        assertEquals("Ce sujet est deja pourvu.", erreur.getMessage());
        verify(inscriptions, never()).save(any());
    }

    @Test
    void inscription_refusee_sans_resultat_pour_ce_sujet() {
        when(examens.findFirstByCandidatIdAndSujetId(anyLong(), anyLong())).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> service.sInscrire(SUJET_ID));
    }

    @Test
    void postuler_est_refuse_a_un_candidat_deja_inscrit_ou_sur_un_sujet_pourvu() {
        when(inscriptions.findByCandidatId(MON_ID)).thenReturn(List.of(new ma.usmba.edoctorat.entity.Inscription()));
        assertThrows(BusinessException.class, () -> service.postuler(new PostulerRequest(SUJET_ID)));

        when(inscriptions.findByCandidatId(MON_ID)).thenReturn(List.of());
        when(inscriptions.existsBySujetId(SUJET_ID)).thenReturn(true);
        assertThrows(BusinessException.class, () -> service.postuler(new PostulerRequest(SUJET_ID)));

        verify(candidatures, never()).save(any(Postuler.class));
    }

    // --------------------------------------------------------------- notifications

    @Test
    void un_resultat_publie_montre_la_decision_au_candidat() {
        unResultat(uneAdmission(Decision.LISTE_ATTENTE, true, true));

        var resultat = service.mesNotifications().get(0);

        assertEquals(Decision.LISTE_ATTENTE, resultat.decision());
        assertEquals(false, resultat.inscrit());
    }

    @Test
    void une_decision_non_publiee_reste_cachee_au_candidat() {
        unResultat(uneAdmission(Decision.LISTE_PRINCIPALE, true, false));

        assertEquals(null, service.mesNotifications().get(0).decision());
    }

    // ------------------------------------------------------------------- fabriques

    private void unResultat(Examiner examen) {
        var notification = new ma.usmba.edoctorat.entity.Notification();
        notification.setType("RESULTAT");
        notification.setSujet(sujet);
        when(notifications.findByCandidatId(MON_ID)).thenReturn(List.of(notification));
        when(examens.findFirstByCandidatIdAndSujetId(MON_ID, SUJET_ID)).thenReturn(Optional.of(examen));
    }

    private DiplomeRequest unDiplome(String type) {
        return new DiplomeRequest("Intitule", type, LocalDate.of(2018, 7, 15), "Bien",
                "Maroc", "FSDM Fes", "Genie Logiciel", "Fes", "Fes", 16.2);
    }

    private Examiner uneAdmission(String decision, boolean valider, boolean publier) {
        Examiner e = new Examiner();
        e.setDecision(decision);
        e.setValider(valider);
        e.setPublier(publier);
        e.setSujet(sujet);
        e.setCandidat(moi);
        return e;
    }

    /** Le cas normal : admis en liste principale, valide et publie. */
    private void admisSurLeSujet() {
        when(examens.findFirstByCandidatIdAndSujetId(MON_ID, SUJET_ID))
                .thenReturn(Optional.of(uneAdmission(Decision.LISTE_PRINCIPALE, true, true)));
    }
}
