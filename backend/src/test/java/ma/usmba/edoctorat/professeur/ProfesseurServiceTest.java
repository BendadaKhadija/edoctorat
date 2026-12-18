package ma.usmba.edoctorat.professeur;

import com.lowagie.text.pdf.PdfReader;
import com.lowagie.text.pdf.parser.PdfTextExtractor;
import ma.usmba.edoctorat.common.BusinessException;
import ma.usmba.edoctorat.entity.CommissionSelection;
import ma.usmba.edoctorat.entity.CommissionSelectionWorkflow;
import ma.usmba.edoctorat.entity.Commission;
import ma.usmba.edoctorat.entity.Examiner;
import ma.usmba.edoctorat.entity.Professeur;
import ma.usmba.edoctorat.entity.Candidat;
import ma.usmba.edoctorat.entity.AuthUser;
import ma.usmba.edoctorat.entity.Sujet;
import ma.usmba.edoctorat.entity.Postuler;
import ma.usmba.edoctorat.professeur.dto.ExaminerRequest;
import ma.usmba.edoctorat.repository.*;
import ma.usmba.edoctorat.security.CurrentUserService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.*;

class ProfesseurServiceTest {

    @Test
    void membreCommissionPeutConsulterLeDossierDuCandidatDeLaCommission() {
        CurrentUserService currentUser = mock(CurrentUserService.class);
        CandidatRepository candidats = mock(CandidatRepository.class);
        PostulerRepository postulers = mock(PostulerRepository.class);
        ExaminerRepository examiners = mock(ExaminerRepository.class);
        DiplomeRepository diplomes = mock(DiplomeRepository.class);

        Professeur membre = new Professeur();
        membre.setId(7L);
        Professeur responsable = new Professeur();
        responsable.setId(8L);
        Sujet sujet = new Sujet();
        sujet.setId(33L);
        sujet.setProfesseur(responsable);
        AuthUser candidatUser = new AuthUser();
        candidatUser.setFirstName("Nora");
        candidatUser.setLastName("Benda");
        Candidat candidat = new Candidat();
        candidat.setId(21L);
        candidat.setUser(candidatUser);
        Postuler candidature = new Postuler();
        candidature.setCandidat(candidat);
        candidature.setSujet(sujet);
        Commission commission = new Commission();
        commission.setProfesseurs(Set.of(membre));
        Examiner evaluation = new Examiner();
        evaluation.setCandidat(candidat);
        evaluation.setSujet(sujet);
        evaluation.setCommission(commission);

        when(currentUser.getCurrentProfesseur()).thenReturn(membre);
        when(candidats.findById(21L)).thenReturn(Optional.of(candidat));
        when(postulers.findByCandidatId(21L)).thenReturn(List.of(candidature));
        when(examiners.findByCandidatId(21L)).thenReturn(List.of(evaluation));
        when(diplomes.findByCandidatId(21L)).thenReturn(List.of());

        ProfesseurService service = new ProfesseurService(
                currentUser, mock(SujetRepository.class), mock(FormationDoctoraleRepository.class),
                mock(ProfesseurRepository.class), mock(CommissionRepository.class), postulers,
                examiners, mock(InscriptionRepository.class), mock(NotificationRepository.class),
                mock(CommissionSelectionRepository.class),
                mock(CommissionSelectionWorkflowRepository.class), candidats, diplomes,
                mock(AnnexeRepository.class), mock(LaboratoireRepository.class));

        assertEquals(21L, service.dossierCandidat(21L).id());
    }

    @Test
    void refuseLeDossierAuProfesseurNonAssocie() {
        CurrentUserService currentUser = mock(CurrentUserService.class);
        CandidatRepository candidats = mock(CandidatRepository.class);
        PostulerRepository postulers = mock(PostulerRepository.class);
        ExaminerRepository examiners = mock(ExaminerRepository.class);

        Professeur professeur = new Professeur();
        professeur.setId(7L);
        Professeur responsable = new Professeur();
        responsable.setId(8L);
        Sujet sujet = new Sujet();
        sujet.setId(33L);
        sujet.setProfesseur(responsable);
        Candidat candidat = new Candidat();
        candidat.setId(21L);
        Postuler candidature = new Postuler();
        candidature.setCandidat(candidat);
        candidature.setSujet(sujet);
        Commission commission = new Commission();
        commission.setProfesseurs(Set.of(responsable));
        Examiner evaluation = new Examiner();
        evaluation.setCandidat(candidat);
        evaluation.setSujet(sujet);
        evaluation.setCommission(commission);

        when(currentUser.getCurrentProfesseur()).thenReturn(professeur);
        when(candidats.findById(21L)).thenReturn(Optional.of(candidat));
        when(postulers.findByCandidatId(21L)).thenReturn(List.of(candidature));
        when(examiners.findByCandidatId(21L)).thenReturn(List.of(evaluation));

        ProfesseurService service = new ProfesseurService(
                currentUser, mock(SujetRepository.class), mock(FormationDoctoraleRepository.class),
                mock(ProfesseurRepository.class), mock(CommissionRepository.class), postulers,
                examiners, mock(InscriptionRepository.class), mock(NotificationRepository.class),
                mock(CommissionSelectionRepository.class),
                mock(CommissionSelectionWorkflowRepository.class), candidats,
                mock(DiplomeRepository.class), mock(AnnexeRepository.class),
                mock(LaboratoireRepository.class));

        assertThrows(BusinessException.class, () -> service.dossierCandidat(21L));
    }

    @Test
    void membreCommissionPeutTelechargerLePvDuSujetAssocie() throws Exception {
        CurrentUserService currentUser = mock(CurrentUserService.class);
        SujetRepository sujets = mock(SujetRepository.class);
        PostulerRepository postulers = mock(PostulerRepository.class);
        ExaminerRepository examiners = mock(ExaminerRepository.class);
        CommissionRepository commissions = mock(CommissionRepository.class);
        CommissionSelectionRepository selections = mock(CommissionSelectionRepository.class);
        CommissionSelectionWorkflowRepository workflows =
                mock(CommissionSelectionWorkflowRepository.class);
        Professeur membre = new Professeur();
        membre.setId(7L);
        AuthUser membreUser = new AuthUser();
        membreUser.setLastName("Membre");
        membreUser.setFirstName("Commission");
        membre.setUser(membreUser);
        Professeur responsable = new Professeur();
        responsable.setId(8L);
        AuthUser responsableUser = new AuthUser();
        responsableUser.setLastName("Responsable");
        responsableUser.setFirstName("Sujet");
        responsable.setUser(responsableUser);
        Sujet sujet = new Sujet();
        sujet.setId(33L);
        sujet.setTitre("Sujet doctoral");
        sujet.setProfesseur(responsable);
        AuthUser candidatUser = new AuthUser();
        candidatUser.setFirstName("Nora");
        candidatUser.setLastName("Benda");
        Candidat candidat = new Candidat();
        candidat.setId(21L);
        candidat.setCne("CNE21");
        candidat.setUser(candidatUser);
        Postuler candidature = new Postuler();
        candidature.setCandidat(candidat);
        candidature.setSujet(sujet);
        Commission commission = new Commission();
        commission.setId(9L);
        commission.setDateCommission(LocalDate.of(2026, 12, 1));
        commission.setHeure(LocalTime.of(9, 0));
        commission.setLieu("Lieu autorise");
        commission.setProfesseurs(Set.of(membre));
        Examiner evaluation = new Examiner();
        evaluation.setCommission(commission);
        evaluation.setCandidat(candidat);
        evaluation.setSujet(sujet);
        evaluation.setDecision("AUCUN");
        Commission autreCommission = new Commission();
        autreCommission.setId(10L);
        autreCommission.setDateCommission(LocalDate.of(2026, 12, 2));
        autreCommission.setLieu("Lieu confidentiel");
        Examiner evaluationAutreCommission = new Examiner();
        evaluationAutreCommission.setCommission(autreCommission);
        evaluationAutreCommission.setCandidat(candidat);
        evaluationAutreCommission.setSujet(sujet);
        evaluationAutreCommission.setDecision("LP");

        CommissionSelection selection = new CommissionSelection();
        selection.setCommission(commission);
        selection.setSujet(sujet);
        selection.setCandidat(candidat);
        selection.setSelected(true);
        CommissionSelection selectionAutreCommission = new CommissionSelection();
        selectionAutreCommission.setCommission(autreCommission);
        selectionAutreCommission.setSujet(sujet);
        selectionAutreCommission.setCandidat(candidat);
        selectionAutreCommission.setSelected(false);

        when(currentUser.getCurrentProfesseur()).thenReturn(membre);
        when(sujets.findById(33L)).thenReturn(Optional.of(sujet));
        when(postulers.findBySujetProfesseurId(8L)).thenReturn(List.of(candidature));
        when(commissions.findByProfesseursId(7L)).thenReturn(List.of(commission));
        when(commissions.findById(9L)).thenReturn(Optional.of(commission));
        when(examiners.findByCommissionProfesseursId(7L)).thenReturn(List.of(evaluation));
        when(examiners.findByCandidatId(21L))
                .thenReturn(List.of(evaluation, evaluationAutreCommission));
        when(examiners.findByCommissionId(9L)).thenReturn(List.of(evaluation));
        when(selections.findBySujetId(33L))
                .thenReturn(List.of(selection, selectionAutreCommission));

        ProfesseurService service = new ProfesseurService(
                currentUser, sujets, mock(FormationDoctoraleRepository.class),
                mock(ProfesseurRepository.class), commissions,
                postulers, examiners, mock(InscriptionRepository.class),
                mock(NotificationRepository.class), selections,
                workflows, mock(CandidatRepository.class),
                mock(DiplomeRepository.class), mock(AnnexeRepository.class),
                mock(LaboratoireRepository.class));

        var response = service.pvSujet(33L, 9L);
        assertEquals(200, response.getStatusCode().value());
        assertEquals("pv-commission-9-sujet-33.pdf",
                response.getHeaders().getContentDisposition().getFilename());
        try (PdfReader reader = new PdfReader(response.getBody())) {
            String contenu = new PdfTextExtractor(reader).getTextFromPage(1);
            assertTrue(contenu.contains("Professeur: Responsable Sujet"));
            assertTrue(contenu.contains("Membre"));
            assertTrue(contenu.contains("Commission:"));
            assertTrue(contenu.contains("Lieu autorise"));
            assertTrue(contenu.contains("Oui"));
            assertTrue(contenu.contains("Nombre de candidats non retenus (AUCUN) : 1"));
            assertFalse(contenu.contains("Lieu confidentiel"));
            assertFalse(contenu.contains("Professeur: Membre Commission"));
        }
    }

    @Test
    void refuseLaConsultationDesEvaluationsDuneCommissionNonAttribuee() {
        CurrentUserService currentUser = mock(CurrentUserService.class);
        CommissionRepository commissions = mock(CommissionRepository.class);
        ExaminerRepository evaluations = mock(ExaminerRepository.class);
        Professeur professeur = new Professeur();
        professeur.setId(7L);
        when(currentUser.getCurrentProfesseur()).thenReturn(professeur);

        Professeur autreProfesseur = new Professeur();
        autreProfesseur.setId(8L);
        Commission commission = new Commission();
        commission.setProfesseurs(Set.of(autreProfesseur));
        when(commissions.findById(91L)).thenReturn(Optional.of(commission));

        ProfesseurService service = new ProfesseurService(
                currentUser,
                mock(SujetRepository.class),
                mock(FormationDoctoraleRepository.class),
                mock(ProfesseurRepository.class),
                commissions,
                mock(PostulerRepository.class),
                evaluations,
                mock(InscriptionRepository.class),
                mock(NotificationRepository.class),
                mock(CommissionSelectionRepository.class),
                mock(CommissionSelectionWorkflowRepository.class),
                mock(CandidatRepository.class),
                mock(DiplomeRepository.class),
                mock(AnnexeRepository.class),
                mock(LaboratoireRepository.class));

        assertThrows(BusinessException.class, () -> service.examiner(91L, null, 50, 0));
        verify(evaluations, never()).findByCommissionId(91L);
    }

    @Test
    void refuseUneDecisionHorsLPLaOuAucun() {
        CurrentUserService currentUser = mock(CurrentUserService.class);
        SujetRepository sujet = mock(SujetRepository.class);
        FormationDoctoraleRepository formation = mock(FormationDoctoraleRepository.class);
        ProfesseurRepository professeurs = mock(ProfesseurRepository.class);
        CommissionRepository commissions = mock(CommissionRepository.class);
        PostulerRepository postuler = mock(PostulerRepository.class);
        ExaminerRepository examinerRepository = mock(ExaminerRepository.class);
        InscriptionRepository inscriptions = mock(InscriptionRepository.class);
        NotificationRepository notifications = mock(NotificationRepository.class);
        CandidatRepository candidats = mock(CandidatRepository.class);
        DiplomeRepository diplomes = mock(DiplomeRepository.class);
        AnnexeRepository annexes = mock(AnnexeRepository.class);
        LaboratoireRepository laboratoires = mock(LaboratoireRepository.class);
        CommissionSelectionRepository selections = mock(CommissionSelectionRepository.class);
        CommissionSelectionWorkflowRepository workflows =
                mock(CommissionSelectionWorkflowRepository.class);

        Professeur professeur = new Professeur();
        professeur.setId(7L);
        when(currentUser.getCurrentProfesseur()).thenReturn(professeur);

        Examiner examiner = new Examiner();
        Commission commission = new Commission();
        commission.setId(9L);
        commission.setProfesseurs(Set.of(professeur));
        examiner.setCommission(commission);
        AuthUser candidatUser = new AuthUser();
        candidatUser.setLastName("Benda");
        candidatUser.setFirstName("Nora");
        candidatUser.setEmail("nora@example.test");
        Candidat candidat = new Candidat();
        candidat.setId(21L);
        candidat.setCne("CNE21");
        candidat.setUser(candidatUser);
        examiner.setCandidat(candidat);
        Sujet sujetTest = new Sujet();
        sujetTest.setId(33L);
        sujetTest.setTitre("Sujet test");
        examiner.setSujet(sujetTest);
        autoriserEvaluationApresConvocation(selections, workflows, examiner, true);
        when(examinerRepository.findById(12L)).thenReturn(Optional.of(examiner));

        ProfesseurService service = new ProfesseurService(
                currentUser, mock(SujetRepository.class), formation, professeurs, commissions, postuler,
                examinerRepository, inscriptions, notifications,
                selections, workflows, candidats, diplomes,
                annexes, laboratoires);

        assertThrows(BusinessException.class, () -> service.modifierEvaluation(
                12L, new ExaminerRequest(15f, 14, null, null, null, "INVALIDE", null, null)));
    }

    @ParameterizedTest
    @ValueSource(strings = {"LP", "LA", "AUCUN"})
    void persisteLesDecisionsAutorisees(String decision) {
        CurrentUserService currentUser = mock(CurrentUserService.class);
        ProfesseurRepository professeurs = mock(ProfesseurRepository.class);
        ExaminerRepository examinerRepository = mock(ExaminerRepository.class);
        CommissionSelectionRepository selections = mock(CommissionSelectionRepository.class);
        CommissionSelectionWorkflowRepository workflows =
                mock(CommissionSelectionWorkflowRepository.class);

        Professeur professeur = new Professeur();
        professeur.setId(7L);
        when(currentUser.getCurrentProfesseur()).thenReturn(professeur);

        Examiner examiner = new Examiner();
        Commission commission = new Commission();
        commission.setId(9L);
        commission.setProfesseurs(Set.of(professeur));
        examiner.setCommission(commission);
        AuthUser candidatUser = new AuthUser();
        candidatUser.setLastName("Benda");
        candidatUser.setFirstName("Nora");
        candidatUser.setEmail("nora@example.test");
        Candidat candidat = new Candidat();
        candidat.setId(21L);
        candidat.setCne("CNE21");
        candidat.setUser(candidatUser);
        examiner.setCandidat(candidat);
        Sujet sujetTest = new Sujet();
        sujetTest.setId(33L);
        sujetTest.setTitre("Sujet test");
        examiner.setSujet(sujetTest);
        autoriserEvaluationApresConvocation(selections, workflows, examiner, true);
        when(examinerRepository.findById(12L)).thenReturn(Optional.of(examiner));
        when(examinerRepository.save(examiner)).thenReturn(examiner);

        ProfesseurService service = new ProfesseurService(
                currentUser,
                mock(SujetRepository.class),
                mock(FormationDoctoraleRepository.class),
                professeurs,
                mock(CommissionRepository.class),
                mock(PostulerRepository.class),
                examinerRepository,
                mock(InscriptionRepository.class),
                mock(NotificationRepository.class),
                selections,
                workflows,
                mock(CandidatRepository.class),
                mock(DiplomeRepository.class),
                mock(AnnexeRepository.class),
                mock(LaboratoireRepository.class));

        service.modifierEvaluation(
                12L, new ExaminerRequest(null, null, null, null, null, decision, null, null));
        assertEquals(decision, examiner.getDecision());
        verify(examinerRepository).save(examiner);
    }

    @Test
    void refuseLaModificationApresValidationDefinitive() {
        CurrentUserService currentUser = mock(CurrentUserService.class);
        Professeur professeur = new Professeur();
        professeur.setId(7L);
        when(currentUser.getCurrentProfesseur()).thenReturn(professeur);
        CommissionSelectionRepository selections = mock(CommissionSelectionRepository.class);
        CommissionSelectionWorkflowRepository workflows =
                mock(CommissionSelectionWorkflowRepository.class);

        Examiner examiner = new Examiner();
        Commission commission = new Commission();
        commission.setId(9L);
        commission.setProfesseurs(Set.of(professeur));
        examiner.setCommission(commission);
        Sujet sujet = new Sujet();
        sujet.setId(33L);
        examiner.setSujet(sujet);
        Candidat candidat = new Candidat();
        candidat.setId(21L);
        examiner.setCandidat(candidat);
        examiner.setValider(true);
        examiner.setDecision("LP");
        autoriserEvaluationApresConvocation(selections, workflows, examiner, true);
        ExaminerRepository evaluations = mock(ExaminerRepository.class);
        when(evaluations.findById(12L)).thenReturn(Optional.of(examiner));

        ProfesseurService service = new ProfesseurService(
                currentUser,
                mock(SujetRepository.class),
                mock(FormationDoctoraleRepository.class),
                mock(ProfesseurRepository.class),
                mock(CommissionRepository.class),
                mock(PostulerRepository.class),
                evaluations,
                mock(InscriptionRepository.class),
                mock(NotificationRepository.class),
                selections,
                workflows,
                mock(CandidatRepository.class),
                mock(DiplomeRepository.class),
                mock(AnnexeRepository.class),
                mock(LaboratoireRepository.class));

        assertThrows(BusinessException.class, () -> service.modifierEvaluation(
                12L, new ExaminerRequest(null, null, null, null, null, "LA", null, null)));
        verify(evaluations, never()).save(any());
    }

    @Test
    void refuseLaValidationSansDecision() {
        CurrentUserService currentUser = mock(CurrentUserService.class);
        Professeur professeur = new Professeur();
        professeur.setId(7L);
        when(currentUser.getCurrentProfesseur()).thenReturn(professeur);
        CommissionSelectionRepository selections = mock(CommissionSelectionRepository.class);
        CommissionSelectionWorkflowRepository workflows =
                mock(CommissionSelectionWorkflowRepository.class);

        Examiner examiner = new Examiner();
        Commission commission = new Commission();
        commission.setId(9L);
        commission.setProfesseurs(Set.of(professeur));
        examiner.setCommission(commission);
        Sujet sujet = new Sujet();
        sujet.setId(33L);
        examiner.setSujet(sujet);
        Candidat candidat = new Candidat();
        candidat.setId(21L);
        examiner.setCandidat(candidat);
        examiner.setDecision(null);
        autoriserEvaluationApresConvocation(selections, workflows, examiner, true);
        ExaminerRepository evaluations = mock(ExaminerRepository.class);
        when(evaluations.findById(12L)).thenReturn(Optional.of(examiner));

        ProfesseurService service = new ProfesseurService(
                currentUser,
                mock(SujetRepository.class),
                mock(FormationDoctoraleRepository.class),
                mock(ProfesseurRepository.class),
                mock(CommissionRepository.class),
                mock(PostulerRepository.class),
                evaluations,
                mock(InscriptionRepository.class),
                mock(NotificationRepository.class),
                selections,
                workflows,
                mock(CandidatRepository.class),
                mock(DiplomeRepository.class),
                mock(AnnexeRepository.class),
                mock(LaboratoireRepository.class));

        assertThrows(BusinessException.class, () -> service.modifierEvaluation(
                12L, new ExaminerRequest(null, null, null, null, null, null, true, null)));
        verify(evaluations, never()).save(any());
    }

    @Test
    void refuseEvaluationAvantValidationEtConvocation() {
        CurrentUserService currentUser = mock(CurrentUserService.class);
        Professeur professeur = new Professeur();
        professeur.setId(7L);
        when(currentUser.getCurrentProfesseur()).thenReturn(professeur);
        Commission commission = new Commission();
        commission.setId(9L);
        commission.setProfesseurs(Set.of(professeur));
        Sujet sujet = new Sujet();
        sujet.setId(33L);
        Candidat candidat = new Candidat();
        candidat.setId(21L);
        Examiner examiner = new Examiner();
        examiner.setCommission(commission);
        examiner.setSujet(sujet);
        examiner.setCandidat(candidat);
        ExaminerRepository evaluations = mock(ExaminerRepository.class);
        when(evaluations.findById(12L)).thenReturn(Optional.of(examiner));

        ProfesseurService service = new ProfesseurService(
                currentUser, mock(SujetRepository.class), mock(FormationDoctoraleRepository.class),
                mock(ProfesseurRepository.class), mock(CommissionRepository.class),
                mock(PostulerRepository.class), evaluations, mock(InscriptionRepository.class),
                mock(NotificationRepository.class), mock(CommissionSelectionRepository.class),
                mock(CommissionSelectionWorkflowRepository.class), mock(CandidatRepository.class),
                mock(DiplomeRepository.class), mock(AnnexeRepository.class),
                mock(LaboratoireRepository.class));

        assertThrows(BusinessException.class, () -> service.modifierEvaluation(
                12L, new ExaminerRequest(15f, null, null, null, null, "LP", null, null)));
        verify(evaluations, never()).save(any());
    }

    @Test
    void pvSujetInclutLesCandidatsLesDecisionsEtLesSignatures() throws Exception {
        CurrentUserService currentUser = mock(CurrentUserService.class);
        SujetRepository sujets = mock(SujetRepository.class);
        PostulerRepository postulers = mock(PostulerRepository.class);
        ExaminerRepository examiners = mock(ExaminerRepository.class);

        AuthUser professeurUser = new AuthUser();
        professeurUser.setLastName("Professeur");
        professeurUser.setFirstName("Ada");
        Professeur professeur = new Professeur();
        professeur.setId(7L);
        professeur.setUser(professeurUser);
        when(currentUser.getCurrentProfesseur()).thenReturn(professeur);

        Sujet sujet = new Sujet();
        sujet.setId(33L);
        sujet.setTitre("Sujet doctoral");
        sujet.setProfesseur(professeur);
        when(sujets.findById(33L)).thenReturn(Optional.of(sujet));

        AuthUser candidatUser = new AuthUser();
        candidatUser.setLastName("Benda");
        candidatUser.setFirstName("Nora");
        Candidat candidat = new Candidat();
        candidat.setId(21L);
        candidat.setCne("CNE21");
        candidat.setUser(candidatUser);
        Postuler candidature = new Postuler();
        candidature.setCandidat(candidat);
        candidature.setSujet(sujet);

        AuthUser candidatSansEvaluationUser = new AuthUser();
        candidatSansEvaluationUser.setLastName("Absent");
        candidatSansEvaluationUser.setFirstName("Sara");
        Candidat candidatSansEvaluation = new Candidat();
        candidatSansEvaluation.setId(22L);
        candidatSansEvaluation.setCne("CNE22");
        candidatSansEvaluation.setUser(candidatSansEvaluationUser);
        Postuler candidatureSansEvaluation = new Postuler();
        candidatureSansEvaluation.setCandidat(candidatSansEvaluation);
        candidatureSansEvaluation.setSujet(sujet);
        when(postulers.findBySujetProfesseurId(7L))
                .thenReturn(List.of(candidature, candidatureSansEvaluation));

        Commission commission = new Commission();
        commission.setId(9L);
        commission.setDateCommission(LocalDate.of(2026, 12, 1));
        commission.setHeure(LocalTime.of(9, 0));
        commission.setLieu("Fes");
        commission.setProfesseurs(Set.of(professeur));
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
        when(examiners.findByCandidatId(21L)).thenReturn(List.of(evaluation));
        when(examiners.findByCandidatId(22L)).thenReturn(List.of());

        ProfesseurService service = new ProfesseurService(
                currentUser, sujets, mock(FormationDoctoraleRepository.class),
                mock(ProfesseurRepository.class), mock(CommissionRepository.class),
                postulers, examiners, mock(InscriptionRepository.class),
                mock(NotificationRepository.class), mock(CommissionSelectionRepository.class),
                mock(CommissionSelectionWorkflowRepository.class), mock(CandidatRepository.class),
                mock(DiplomeRepository.class), mock(AnnexeRepository.class),
                mock(LaboratoireRepository.class));

        var response = service.pvSujet(33L);

        assertEquals(200, response.getStatusCode().value());
        try (PdfReader reader = new PdfReader(response.getBody())) {
            String contenu = new PdfTextExtractor(reader).getTextFromPage(1);
            assertTrue(contenu.contains("Benda Nora"));
            assertTrue(contenu.contains("Absent Sara"));
            assertTrue(contenu.toLowerCase().contains("liste principale"));
            assertTrue(contenu.contains("CNE21"));
            assertTrue(contenu.contains("Francais"));
            assertTrue(contenu.contains("Professeur Ada"));
        }
    }

    private void autoriserEvaluationApresConvocation(
            CommissionSelectionRepository selections,
            CommissionSelectionWorkflowRepository workflows,
            Examiner examiner,
            boolean verrouillee) {
        CommissionSelection selection = new CommissionSelection();
        selection.setCommission(examiner.getCommission());
        selection.setSujet(examiner.getSujet());
        selection.setCandidat(examiner.getCandidat());
        selection.setSelected(true);
        selection.setNotificationCreee(true);
        when(selections.findByCommissionIdAndSujetIdAndCandidatId(
                examiner.getCommission().getId(),
                examiner.getSujet().getId(),
                examiner.getCandidat().getId()))
                .thenReturn(Optional.of(selection));

        CommissionSelectionWorkflow workflow = new CommissionSelectionWorkflow();
        workflow.setVerrouillee(verrouillee);
        when(workflows.findByCommissionIdAndSujetId(
                examiner.getCommission().getId(), examiner.getSujet().getId()))
                .thenReturn(Optional.of(workflow));
    }
}
