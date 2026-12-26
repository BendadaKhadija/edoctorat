package ma.usmba.edoctorat.labo;

import com.lowagie.text.pdf.PdfReader;
import com.lowagie.text.pdf.parser.PdfTextExtractor;
import ma.usmba.edoctorat.common.BusinessException;
import ma.usmba.edoctorat.common.ResourceNotFoundException;
import ma.usmba.edoctorat.entity.AuthUser;
import ma.usmba.edoctorat.entity.Candidat;
import ma.usmba.edoctorat.entity.Commission;
import ma.usmba.edoctorat.entity.Examiner;
import ma.usmba.edoctorat.entity.FormationDoctorale;
import ma.usmba.edoctorat.entity.Laboratoire;
import ma.usmba.edoctorat.entity.Postuler;
import ma.usmba.edoctorat.entity.Professeur;
import ma.usmba.edoctorat.entity.Sujet;
import ma.usmba.edoctorat.repository.*;
import ma.usmba.edoctorat.security.CurrentUserService;
import org.junit.jupiter.api.Test;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.HttpStatus;

import java.io.ByteArrayInputStream;
import java.time.LocalDate;
import java.time.LocalTime;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.*;

class LaboServiceTest {

    @Test
    void refuseUnImportCsvSansFichier() {
        CurrentUserService currentUser = mock(CurrentUserService.class);
        LaboratoireRepository laboratoires = mock(LaboratoireRepository.class);

        Professeur directeur = new Professeur();
        directeur.setId(3L);
        Laboratoire laboratoire = new Laboratoire();
        laboratoire.setId(1L);
        laboratoire.setDirecteur(directeur);

        when(currentUser.getCurrentProfesseur()).thenReturn(directeur);
        when(laboratoires.findByDirecteurId(3L)).thenReturn(Optional.of(laboratoire));

        LaboService service = new LaboService(
                currentUser,
                laboratoires,
                mock(ProfesseurRepository.class),
                mock(SujetRepository.class),
                mock(FormationDoctoraleRepository.class),
                mock(PostulerRepository.class),
                mock(ExaminerRepository.class),
                mock(NotificationRepository.class),
                mock(CommissionRepository.class),
                mock(InscriptionRepository.class));

        assertThrows(BusinessException.class, () -> service.importerSujetsCsv(null));
    }

    @Test
    void importeUnTitreCsvContenantUneVirgule() throws Exception {
        CurrentUserService currentUser = mock(CurrentUserService.class);
        LaboratoireRepository laboratoires = mock(LaboratoireRepository.class);
        ProfesseurRepository professeurs = mock(ProfesseurRepository.class);
        SujetRepository sujets = mock(SujetRepository.class);
        FormationDoctoraleRepository formations = mock(FormationDoctoraleRepository.class);

        Professeur directeur = new Professeur();
        directeur.setId(3L);
        Laboratoire laboratoire = new Laboratoire();
        laboratoire.setId(1L);
        laboratoire.setDirecteur(directeur);

        Professeur auteur = new Professeur();
        auteur.setId(4L);
        auteur.setLabo(laboratoire);
        AuthUser auteurUser = new AuthUser();
        auteurUser.setLastName("Professeur");
        auteurUser.setFirstName("Test");
        auteur.setUser(auteurUser);
        when(currentUser.getCurrentProfesseur()).thenReturn(directeur);
        when(laboratoires.findByDirecteurId(3L)).thenReturn(Optional.of(laboratoire));
        when(professeurs.findById(4L)).thenReturn(Optional.of(auteur));
        when(formations.findById(5L)).thenReturn(Optional.of(new FormationDoctorale()));
        when(sujets.save(any(Sujet.class))).thenAnswer(invocation -> invocation.getArgument(0));

        MultipartFile fichier = mock(MultipartFile.class);
        when(fichier.isEmpty()).thenReturn(false);
        when(fichier.getOriginalFilename()).thenReturn("sujets.csv");
        when(fichier.getInputStream()).thenReturn(new ByteArrayInputStream(
                ("titre,description,formationDoctoraleId,professeurId\n"
                        + "\"Sujet, avec virgule\",Description,5,4\n")
                        .getBytes(StandardCharsets.UTF_8)));

        LaboService service = new LaboService(
                currentUser,
                laboratoires,
                professeurs,
                sujets,
                formations,
                mock(PostulerRepository.class),
                mock(ExaminerRepository.class),
                mock(NotificationRepository.class),
                mock(CommissionRepository.class),
                mock(InscriptionRepository.class));

        assertEquals(1, service.importerSujetsCsv(fichier));
        verify(sujets).save(argThat(sujet -> "Sujet, avec virgule".equals(sujet.getTitre())));
    }

    @Test
    void refuseLesGuillemetsCsvMalFormesAvantLaCreation() throws Exception {
        CurrentUserService currentUser = mock(CurrentUserService.class);
        LaboratoireRepository laboratoires = mock(LaboratoireRepository.class);
        SujetRepository sujets = mock(SujetRepository.class);

        Professeur directeur = new Professeur();
        directeur.setId(3L);
        Laboratoire laboratoire = new Laboratoire();
        laboratoire.setId(1L);
        when(currentUser.getCurrentProfesseur()).thenReturn(directeur);
        when(laboratoires.findByDirecteurId(3L)).thenReturn(Optional.of(laboratoire));

        MultipartFile fichier = mock(MultipartFile.class);
        when(fichier.isEmpty()).thenReturn(false);
        when(fichier.getOriginalFilename()).thenReturn("sujets.csv");
        when(fichier.getInputStream()).thenReturn(new ByteArrayInputStream(
                ("titre,formationDoctoraleId,professeurId\n"
                        + "\"Sujet,5,4\n")
                        .getBytes(StandardCharsets.UTF_8)));

        LaboService service = new LaboService(
                currentUser,
                laboratoires,
                mock(ProfesseurRepository.class),
                sujets,
                mock(FormationDoctoraleRepository.class),
                mock(PostulerRepository.class),
                mock(ExaminerRepository.class),
                mock(NotificationRepository.class),
                mock(CommissionRepository.class),
                mock(InscriptionRepository.class));

        assertThrows(BusinessException.class, () -> service.importerSujetsCsv(fichier));
        verify(sujets, never()).save(any());
    }

    @Test
    void pvGlobalInclutLesCandidatsEtLesDecisionsSansFabriquerDeNotes() throws Exception {
        CurrentUserService currentUser = mock(CurrentUserService.class);
        LaboratoireRepository laboratoires = mock(LaboratoireRepository.class);
        CommissionRepository commissions = mock(CommissionRepository.class);
        ExaminerRepository examiners = mock(ExaminerRepository.class);
        PostulerRepository postulers = mock(PostulerRepository.class);

        AuthUser directeurUser = new AuthUser();
        directeurUser.setLastName("Directeur");
        directeurUser.setFirstName("Labo");
        Professeur directeur = new Professeur();
        directeur.setId(3L);
        directeur.setUser(directeurUser);
        when(currentUser.getCurrentProfesseur()).thenReturn(directeur);

        Laboratoire laboratoire = new Laboratoire();
        laboratoire.setId(1L);
        laboratoire.setNomLaboratoire("Laboratoire QA");
        laboratoire.setDirecteur(directeur);
        when(laboratoires.findByDirecteurId(3L)).thenReturn(Optional.of(laboratoire));

        AuthUser professeurUser = new AuthUser();
        professeurUser.setLastName("Professeur");
        professeurUser.setFirstName("Ada");
        Professeur professeur = new Professeur();
        professeur.setId(4L);
        professeur.setUser(professeurUser);
        professeur.setLabo(laboratoire);

        Sujet sujet = new Sujet();
        sujet.setId(8L);
        sujet.setTitre("Sujet du laboratoire");
        sujet.setProfesseur(professeur);

        AuthUser candidatUser = new AuthUser();
        candidatUser.setLastName("Benda");
        candidatUser.setFirstName("Nora");
        Candidat candidat = new Candidat();
        candidat.setId(21L);
        candidat.setCne("CNE21");
        candidat.setUser(candidatUser);

        AuthUser candidatSansEvaluationUser = new AuthUser();
        candidatSansEvaluationUser.setLastName("Absent");
        candidatSansEvaluationUser.setFirstName("Sara");
        Candidat candidatSansEvaluation = new Candidat();
        candidatSansEvaluation.setId(22L);
        candidatSansEvaluation.setCne("CNE22");
        candidatSansEvaluation.setUser(candidatSansEvaluationUser);

        Postuler candidature = new Postuler();
        candidature.setCandidat(candidat);
        candidature.setSujet(sujet);
        Postuler candidatureSansEvaluation = new Postuler();
        candidatureSansEvaluation.setCandidat(candidatSansEvaluation);
        candidatureSansEvaluation.setSujet(sujet);
        when(postulers.findBySujetProfesseurLaboId(1L))
                .thenReturn(List.of(candidature, candidatureSansEvaluation));

        Commission commission = new Commission();
        commission.setId(9L);
        commission.setLabo(laboratoire);
        commission.setDateCommission(LocalDate.of(2026, 12, 1));
        commission.setHeure(LocalTime.of(9, 0));
        commission.setLieu("Fes");
        commission.setProfesseurs(Set.of(professeur));
        when(commissions.findByLaboId(1L)).thenReturn(List.of(commission));

        Examiner evaluation = new Examiner();
        evaluation.setCommission(commission);
        evaluation.setSujet(sujet);
        evaluation.setCandidat(candidat);
        evaluation.setDecision("LP");
        evaluation.setNoteDossier(17f);
        evaluation.setNoteEcrite(16);
        evaluation.setNoteEntretien(18);
        evaluation.setLangueDossier("Francais");
        evaluation.setLangueEntretien("Arabe");
        when(examiners.findByCommissionId(9L)).thenReturn(List.of(evaluation));

        LaboService service = new LaboService(
                currentUser, laboratoires, mock(ProfesseurRepository.class),
                mock(SujetRepository.class), mock(FormationDoctoraleRepository.class),
                postulers, examiners, mock(NotificationRepository.class),
                commissions, mock(InscriptionRepository.class));

        var response = service.pvGlobal();

        assertEquals(200, response.getStatusCode().value());
        try (PdfReader reader = new PdfReader(response.getBody())) {
            String contenu = new PdfTextExtractor(reader).getTextFromPage(1);
            assertTrue(contenu.contains("Benda Nora"));
            assertTrue(contenu.contains("Absent Sara"));
            assertTrue(contenu.toLowerCase().contains("liste principale"));
            assertTrue(contenu.contains("Sujet du laboratoire"));
            assertTrue(contenu.contains("CNE21"));
            assertTrue(contenu.contains("Francais"));
            assertTrue(contenu.contains("Professeur Ada"));
        }
    }

    @Test
    void refuseDeModifierUneEvaluationVerrouillee() {
        CurrentUserService currentUser = mock(CurrentUserService.class);
        LaboratoireRepository laboratoires = mock(LaboratoireRepository.class);
        ExaminerRepository examiners = mock(ExaminerRepository.class);
        Professeur directeur = new Professeur();
        directeur.setId(3L);
        when(currentUser.getCurrentProfesseur()).thenReturn(directeur);

        Laboratoire laboratoire = new Laboratoire();
        laboratoire.setId(1L);
        when(laboratoires.findByDirecteurId(3L)).thenReturn(Optional.of(laboratoire));

        Commission commission = new Commission();
        commission.setLabo(laboratoire);
        Examiner evaluation = new Examiner();
        evaluation.setCommission(commission);
        evaluation.setDecision("LP");
        evaluation.setValider(true);
        when(examiners.findById(44L)).thenReturn(Optional.of(evaluation));

        LaboService service = new LaboService(
                currentUser, laboratoires, mock(ProfesseurRepository.class),
                mock(SujetRepository.class), mock(FormationDoctoraleRepository.class),
                mock(PostulerRepository.class), examiners, mock(NotificationRepository.class),
                mock(CommissionRepository.class), mock(InscriptionRepository.class));

        BusinessException erreur = assertThrows(BusinessException.class,
                () -> service.validerExaminer(44L,
                        new ma.usmba.edoctorat.professeur.dto.ExaminerRequest(
                                12f, null, null, null, null, "LP", null, null)));

        assertEquals(HttpStatus.CONFLICT, erreur.getStatus());
        verify(examiners, never()).save(any());
    }

    @Test
    void refuseUnSujetAppartenantAUnAutreLaboratoire() {
        CurrentUserService currentUser = mock(CurrentUserService.class);
        LaboratoireRepository laboratoires = mock(LaboratoireRepository.class);
        SujetRepository sujets = mock(SujetRepository.class);
        Professeur directeur = new Professeur();
        directeur.setId(3L);
        when(currentUser.getCurrentProfesseur()).thenReturn(directeur);

        Laboratoire laboratoireCourant = new Laboratoire();
        laboratoireCourant.setId(1L);
        when(laboratoires.findByDirecteurId(3L)).thenReturn(Optional.of(laboratoireCourant));

        Laboratoire autreLaboratoire = new Laboratoire();
        autreLaboratoire.setId(2L);
        Professeur auteurAutreLabo = new Professeur();
        auteurAutreLabo.setLabo(autreLaboratoire);
        Sujet sujetAutreLabo = new Sujet();
        sujetAutreLabo.setId(80L);
        sujetAutreLabo.setProfesseur(auteurAutreLabo);
        when(sujets.findById(80L)).thenReturn(Optional.of(sujetAutreLabo));

        LaboService service = new LaboService(
                currentUser, laboratoires, mock(ProfesseurRepository.class), sujets,
                mock(FormationDoctoraleRepository.class), mock(PostulerRepository.class),
                mock(ExaminerRepository.class), mock(NotificationRepository.class),
                mock(CommissionRepository.class), mock(InscriptionRepository.class));

        assertThrows(ResourceNotFoundException.class, () -> service.modifierSujet(
                80L, new ma.usmba.edoctorat.professeur.dto.SujetRequest(
                        "Sujet", "Description", 5L, null, 4L, false)));
        verify(sujets, never()).save(any());
    }
}
