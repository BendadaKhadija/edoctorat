package ma.usmba.edoctorat.professeur;

import com.lowagie.text.pdf.PdfReader;
import com.lowagie.text.pdf.parser.PdfTextExtractor;
import ma.usmba.edoctorat.common.BusinessException;
import ma.usmba.edoctorat.common.PeriodeService;
import ma.usmba.edoctorat.common.ResourceNotFoundException;
import ma.usmba.edoctorat.entity.CommissionSelection;
import ma.usmba.edoctorat.entity.CommissionSelectionWorkflow;
import ma.usmba.edoctorat.entity.Commission;
import ma.usmba.edoctorat.entity.Examiner;
import ma.usmba.edoctorat.entity.FormationDoctorale;
import ma.usmba.edoctorat.entity.Inscription;
import ma.usmba.edoctorat.entity.Professeur;
import ma.usmba.edoctorat.entity.Candidat;
import ma.usmba.edoctorat.entity.AuthUser;
import ma.usmba.edoctorat.entity.Sujet;
import ma.usmba.edoctorat.entity.Postuler;
import ma.usmba.edoctorat.professeur.dto.ExaminerRequest;
import ma.usmba.edoctorat.professeur.dto.SujetRequest;
import ma.usmba.edoctorat.repository.*;
import ma.usmba.edoctorat.security.CurrentUserService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.http.HttpStatus;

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

    private static Professeur unProfesseur(Long id, String nom) {
        AuthUser user = new AuthUser();
        user.setLastName(nom);
        user.setFirstName("Prenom" + id);
        Professeur professeur = new Professeur();
        professeur.setId(id);
        professeur.setUser(user);
        return professeur;
    }

    /** Professeur connecte : 7. Autres professeurs : 8 (Zahra) et 9 (alami). Formation : 5. */
    private static ProfesseurService servicePourSujets(SujetRepository sujets) {
        return servicePourSujets(sujets, mock(PostulerRepository.class), mock(PeriodeService.class));
    }

    private static ProfesseurService servicePourSujets(SujetRepository sujets, PostulerRepository postulers,
                                                       PeriodeService periodes) {
        CurrentUserService currentUser = mock(CurrentUserService.class);
        ProfesseurRepository professeurs = mock(ProfesseurRepository.class);
        FormationDoctoraleRepository formations = mock(FormationDoctoraleRepository.class);
        Professeur connecte = unProfesseur(7L, "Moi");
        Professeur zahra = unProfesseur(8L, "Zahra");
        Professeur alami = unProfesseur(9L, "alami");
        when(currentUser.getCurrentProfesseur()).thenReturn(connecte);
        when(professeurs.findAll()).thenReturn(List.of(connecte, zahra, alami));
        when(professeurs.findById(7L)).thenReturn(Optional.of(connecte));
        when(professeurs.findById(8L)).thenReturn(Optional.of(zahra));
        when(formations.findById(5L)).thenReturn(Optional.of(new FormationDoctorale()));
        when(sujets.save(any(Sujet.class))).thenAnswer(invocation -> invocation.getArgument(0));
        return new ProfesseurService(
                currentUser, sujets, formations, professeurs, mock(CommissionRepository.class),
                postulers, mock(ExaminerRepository.class),
                mock(InscriptionRepository.class), mock(NotificationRepository.class),
                mock(CommissionSelectionRepository.class),
                mock(CommissionSelectionWorkflowRepository.class), mock(CandidatRepository.class),
                mock(DiplomeRepository.class), mock(AnnexeRepository.class),
                mock(LaboratoireRepository.class), periodes);
    }

    /** Evaluation 12 (commission 9, sujet 33, candidat 21) dont la selection est validee ou non. */
    private static ProfesseurService servicePourDecision(Examiner examiner, boolean convoque,
                                                         boolean selectionValidee) {
        CurrentUserService currentUser = mock(CurrentUserService.class);
        ExaminerRepository examiners = mock(ExaminerRepository.class);
        CommissionSelectionRepository selections = mock(CommissionSelectionRepository.class);
        CommissionSelectionWorkflowRepository workflows = mock(CommissionSelectionWorkflowRepository.class);
        Professeur professeur = unProfesseur(7L, "Moi");
        Commission commission = new Commission();
        commission.setId(9L);
        commission.setProfesseurs(Set.of(professeur));
        AuthUser user = new AuthUser();
        user.setLastName("Benda");
        user.setFirstName("Nora");
        Candidat candidat = new Candidat();
        candidat.setId(21L);
        candidat.setUser(user);
        Sujet sujet = new Sujet();
        sujet.setId(33L);
        examiner.setCommission(commission);
        examiner.setCandidat(candidat);
        examiner.setSujet(sujet);
        CommissionSelection selection = new CommissionSelection();
        selection.setSelected(convoque);
        selection.setNotificationCreee(convoque);
        CommissionSelectionWorkflow workflow = new CommissionSelectionWorkflow();
        workflow.setVerrouillee(selectionValidee);
        when(currentUser.getCurrentProfesseur()).thenReturn(professeur);
        when(examiners.findById(12L)).thenReturn(Optional.of(examiner));
        when(examiners.save(examiner)).thenReturn(examiner);
        when(selections.findByCommissionIdAndSujetIdAndCandidatId(9L, 33L, 21L))
                .thenReturn(Optional.of(selection));
        when(workflows.findByCommissionIdAndSujetId(9L, 33L)).thenReturn(Optional.of(workflow));
        return new ProfesseurService(
                currentUser, mock(SujetRepository.class), mock(FormationDoctoraleRepository.class),
                mock(ProfesseurRepository.class), mock(CommissionRepository.class),
                mock(PostulerRepository.class), examiners, mock(InscriptionRepository.class),
                mock(NotificationRepository.class), selections, workflows,
                mock(CandidatRepository.class), mock(DiplomeRepository.class),
                mock(AnnexeRepository.class), mock(LaboratoireRepository.class), mock(PeriodeService.class));
    }

    private static ExaminerRequest decision(String decision) {
        return new ExaminerRequest(null, null, null, null, null, decision, null);
    }

    @Test
    void rejetteLeDossierDunCandidatNonConvoque() {
        Examiner examiner = new Examiner();
        servicePourDecision(examiner, false, true)
                .modifierEvaluation(12L, new ExaminerRequest(8f, null, null, null, null, "REJETE", null));

        assertEquals("REJETE", examiner.getDecision());
        assertEquals(8f, examiner.getNoteDossier());
    }

    @Test
    void refuseUneDecisionIncoherenteAvecLaConvocation() {
        assertThrows(BusinessException.class, () -> servicePourDecision(new Examiner(), true, true)
                .modifierEvaluation(12L, decision("REJETE")));
        assertThrows(BusinessException.class, () -> servicePourDecision(new Examiner(), false, false)
                .modifierEvaluation(12L, decision("REJETE")));
        assertThrows(BusinessException.class, () -> servicePourDecision(new Examiner(), false, true)
                .modifierEvaluation(12L, decision("ABSENT")));
    }

    @Test
    void unCandidatAbsentNaPasDeNotesDentretien() {
        Examiner examiner = new Examiner();
        examiner.setNoteEntretien(12);
        ProfesseurService service = servicePourDecision(examiner, true, true);

        assertThrows(BusinessException.class, () -> service.modifierEvaluation(
                12L, new ExaminerRequest(null, 14, null, null, null, "ABSENT", null)));
        service.modifierEvaluation(12L, decision("ABSENT"));

        assertEquals("ABSENT", examiner.getDecision());
        assertEquals(null, examiner.getNoteEntretien());
    }

    @Test
    void refuseDeToucherAuxSujetsHorsPeriode() {
        SujetRepository sujets = mock(SujetRepository.class);
        PeriodeService periodes = mock(PeriodeService.class);
        doThrow(new BusinessException("fermee")).when(periodes).verifier("proposition");
        ProfesseurService service = servicePourSujets(sujets, mock(PostulerRepository.class), periodes);
        Sujet sujet = new Sujet();
        sujet.setId(33L);
        sujet.setProfesseur(unProfesseur(7L, "Moi"));
        sujet.setFormationDoctorale(new FormationDoctorale());
        when(sujets.findById(33L)).thenReturn(Optional.of(sujet));
        SujetRequest request = new SujetRequest("Titre", null, 5L, null, null);

        assertThrows(BusinessException.class, () -> service.creerSujet(request));
        assertThrows(BusinessException.class, () -> service.modifierSujet(33L, request));
        assertThrows(BusinessException.class, () -> service.supprimerSujet(33L));
        verify(sujets, never()).save(any());
        verify(sujets, never()).delete(any());
        assertEquals(33L, service.sujet(33L).id());   // la consultation reste possible
    }

    @Test
    void leDetailDunSujetEstReserveAuDirecteurEtAuCoDirecteur() {
        SujetRepository sujets = mock(SujetRepository.class);
        ProfesseurService service = servicePourSujets(sujets);
        Sujet sujet = new Sujet();
        sujet.setId(33L);
        sujet.setProfesseur(unProfesseur(8L, "Zahra"));
        sujet.setFormationDoctorale(new FormationDoctorale());
        when(sujets.findById(33L)).thenReturn(Optional.of(sujet));

        assertThrows(ResourceNotFoundException.class, () -> service.sujet(33L));
        sujet.setCoDirecteur(unProfesseur(7L, "Moi"));
        assertEquals(33L, service.sujet(33L).id());
        assertFalse(service.sujet(33L).modifiable());
        sujet.setProfesseur(unProfesseur(7L, "Moi"));
        assertTrue(service.sujet(33L).modifiable());
    }

    @Test
    void listeLesInscritsDesSujetsEnCoDirection() {
        CurrentUserService currentUser = mock(CurrentUserService.class);
        InscriptionRepository inscriptions = mock(InscriptionRepository.class);
        Professeur coDirecteur = unProfesseur(7L, "Moi");
        Sujet sujet = new Sujet();
        sujet.setId(33L);
        Candidat candidat = new Candidat();
        candidat.setId(21L);
        candidat.setUser(coDirecteur.getUser());
        Inscription inscription = new Inscription();
        inscription.setSujet(sujet);
        inscription.setCandidat(candidat);
        when(currentUser.getCurrentProfesseur()).thenReturn(coDirecteur);
        when(inscriptions.findBySujetProfesseurIdOrSujetCoDirecteurId(7L, 7L)).thenReturn(List.of(inscription));
        ProfesseurService service = new ProfesseurService(
                currentUser, mock(SujetRepository.class), mock(FormationDoctoraleRepository.class),
                mock(ProfesseurRepository.class), mock(CommissionRepository.class),
                mock(PostulerRepository.class), mock(ExaminerRepository.class), inscriptions,
                mock(NotificationRepository.class), mock(CommissionSelectionRepository.class),
                mock(CommissionSelectionWorkflowRepository.class), mock(CandidatRepository.class),
                mock(DiplomeRepository.class), mock(AnnexeRepository.class),
                mock(LaboratoireRepository.class), mock(PeriodeService.class));

        assertEquals(1, service.inscrits(null, null).results().size());
    }

    @Test
    void listeLesCandidatsDesSujetsEnCoDirection() {
        PostulerRepository postulers = mock(PostulerRepository.class);
        Sujet sujet = new Sujet();
        sujet.setId(33L);
        sujet.setTitre("Sujet co-dirige");
        sujet.setProfesseur(unProfesseur(8L, "Zahra"));
        sujet.setCoDirecteur(unProfesseur(7L, "Moi"));
        Candidat candidat = new Candidat();
        candidat.setId(21L);
        candidat.setUser(unProfesseur(21L, "Benda").getUser());
        Postuler candidature = new Postuler();
        candidature.setId(1L);
        candidature.setCandidat(candidat);
        candidature.setSujet(sujet);
        when(postulers.findBySujetProfesseurIdOrSujetCoDirecteurId(7L, 7L)).thenReturn(List.of(candidature));

        var page = servicePourSujets(mock(SujetRepository.class), postulers, mock(PeriodeService.class))
                .candidats(null, null);

        assertEquals(1, page.results().size());
    }

    @Test
    void creeUnSujetNonPublieAvecSonCoDirecteur() {
        var sujet = servicePourSujets(mock(SujetRepository.class))
                .creerSujet(new SujetRequest("Sujet", "Description", 5L, 8L, null));

        assertEquals(8L, sujet.coDirecteur().id());
        assertFalse(sujet.publier());
    }

    @Test
    void modifierUnSujetPublieNeLeDepubliePas() {
        SujetRepository sujets = mock(SujetRepository.class);
        ProfesseurService service = servicePourSujets(sujets);
        Sujet publie = new Sujet();
        publie.setId(33L);
        publie.setProfesseur(unProfesseur(7L, "Moi"));
        publie.setPublier(true);
        when(sujets.findById(33L)).thenReturn(Optional.of(publie));

        var sujet = service.modifierSujet(33L, new SujetRequest("Titre", null, 5L, 8L, null));

        assertTrue(sujet.publier());
        assertEquals(8L, sujet.coDirecteur().id());
    }

    @Test
    void refuseDeSeChoisirCommeCoDirecteur() {
        SujetRepository sujets = mock(SujetRepository.class);
        ProfesseurService service = servicePourSujets(sujets);

        assertThrows(BusinessException.class,
                () -> service.creerSujet(new SujetRequest("Sujet", null, 5L, 7L, null)));
        verify(sujets, never()).save(any());
    }

    @Test
    void listeLesCoDirecteursTriesSansLeProfesseurConnecte() {
        var page = servicePourSujets(mock(SujetRepository.class)).professeurs(null, null);

        assertEquals(List.of(9L, 8L), page.results().stream().map(p -> p.id()).toList());
    }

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
                mock(AnnexeRepository.class), mock(LaboratoireRepository.class), mock(PeriodeService.class));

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
                mock(LaboratoireRepository.class), mock(PeriodeService.class));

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
                mock(LaboratoireRepository.class), mock(PeriodeService.class));

        var response = service.pvSujet(33L, 9L, LanguePv.FR);
        assertEquals(200, response.getStatusCode().value());
        assertEquals("pv-commission-9-sujet-33.pdf",
                response.getHeaders().getContentDisposition().getFilename());
        try (PdfReader reader = new PdfReader(response.getBody())) {
            String contenu = new PdfTextExtractor(reader).getTextFromPage(1);
            assertTrue(contenu.contains("Professeur : Responsable Sujet"));
            assertTrue(contenu.contains("Membre"));
            assertTrue(contenu.contains("Commission :"));
            assertTrue(contenu.contains("Lieu autorise"));
            assertTrue(contenu.contains("Oui"));
            assertTrue(contenu.contains("Non retenu (AUCUN) : "));
            assertFalse(contenu.contains("Lieu confidentiel"));
            assertFalse(contenu.contains("Professeur : Membre Commission"));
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
                mock(LaboratoireRepository.class), mock(PeriodeService.class));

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
                annexes, laboratoires, mock(PeriodeService.class));

        assertThrows(BusinessException.class, () -> service.modifierEvaluation(
                12L, new ExaminerRequest(15f, 14, null, null, null, "INVALIDE", null)));
    }

    @ParameterizedTest
    @ValueSource(strings = {"LP", "LA", "AUCUN", "ABSENT"})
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
                mock(LaboratoireRepository.class), mock(PeriodeService.class));

        service.modifierEvaluation(
                12L, new ExaminerRequest(null, null, null, null, null, decision, null));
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
                mock(LaboratoireRepository.class), mock(PeriodeService.class));

        assertThrows(BusinessException.class, () -> service.modifierEvaluation(
                12L, new ExaminerRequest(null, null, null, null, null, "LA", null)));
        verify(evaluations, never()).save(any());
    }

    @Test
    void refuseLaValidationParLeProfesseur() {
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
                mock(LaboratoireRepository.class), mock(PeriodeService.class));

        BusinessException erreur = assertThrows(BusinessException.class, () -> service.modifierEvaluation(
                12L, new ExaminerRequest(null, null, null, null, null, null, true)));
        assertEquals(HttpStatus.FORBIDDEN, erreur.getStatus());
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
                mock(LaboratoireRepository.class), mock(PeriodeService.class));

        assertThrows(BusinessException.class, () -> service.modifierEvaluation(
                12L, new ExaminerRequest(15f, null, null, null, null, "LP", null)));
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
                mock(LaboratoireRepository.class), mock(PeriodeService.class));

        var response = service.pvSujet(33L, null, LanguePv.FR);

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
