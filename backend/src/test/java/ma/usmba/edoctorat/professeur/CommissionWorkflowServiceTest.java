package ma.usmba.edoctorat.professeur;

import ma.usmba.edoctorat.common.BusinessException;
import ma.usmba.edoctorat.entity.*;
import ma.usmba.edoctorat.professeur.dto.SelectionDto;
import ma.usmba.edoctorat.professeur.dto.SelectionRequest;
import ma.usmba.edoctorat.repository.*;
import ma.usmba.edoctorat.security.CurrentUserService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;

class CommissionWorkflowServiceTest {

    @Test
    void membreCommissionPeutConsulterLesCandidatsDUnSujetAssocie() {
        CurrentUserService currentUser = mock(CurrentUserService.class);
        CommissionRepository commissions = mock(CommissionRepository.class);
        SujetRepository sujets = mock(SujetRepository.class);
        PostulerRepository postulers = mock(PostulerRepository.class);
        CommissionSelectionRepository selections = mock(CommissionSelectionRepository.class);
        CommissionSelectionWorkflowRepository workflows =
                mock(CommissionSelectionWorkflowRepository.class);
        ExaminerRepository examiners = mock(ExaminerRepository.class);

        Professeur membre = new Professeur();
        membre.setId(7L);
        Professeur responsable = new Professeur();
        responsable.setId(8L);
        Sujet sujet = new Sujet();
        sujet.setId(8L);
        sujet.setProfesseur(responsable);
        Commission commission = new Commission();
        commission.setId(9L);
        commission.setProfesseurs(Set.of(membre));
        CommissionSelectionWorkflow workflow = new CommissionSelectionWorkflow();
        Candidat candidat = new Candidat();
        candidat.setId(21L);
        AuthUser utilisateur = new AuthUser();
        utilisateur.setFirstName("Nora");
        utilisateur.setLastName("Benda");
        candidat.setUser(utilisateur);
        Postuler candidature = new Postuler();
        candidature.setCandidat(candidat);
        candidature.setSujet(sujet);

        when(currentUser.getCurrentProfesseur()).thenReturn(membre);
        when(commissions.findById(9L)).thenReturn(Optional.of(commission));
        when(sujets.findById(8L)).thenReturn(Optional.of(sujet));
        when(workflows.findByCommissionIdAndSujetId(9L, 8L))
                .thenReturn(Optional.of(workflow));
        when(examiners.findByCommissionId(9L)).thenReturn(List.of(evaluationPour(sujet)));
        when(postulers.findBySujetProfesseurId(8L)).thenReturn(List.of(candidature));
        when(selections.findByCommissionIdAndSujetId(9L, 8L)).thenReturn(List.of());
        when(selections.existsByCommissionIdAndSujetIdAndVerrouilleeTrue(9L, 8L))
                .thenReturn(false);

        CommissionWorkflowService service = new CommissionWorkflowService(
                currentUser, commissions, sujets, postulers, selections, workflows,
                examiners, mock(NotificationRepository.class));

        SelectionDto result = service.candidatsSelection(9L, 8L);

        assertEquals(1, result.candidats().size());
        assertEquals(21L, result.candidats().get(0).candidatId());
    }

    @Test
    void refuseTouteModificationApresVerrouillage() {
        CurrentUserService currentUser = mock(CurrentUserService.class);
        CommissionRepository commissions = mock(CommissionRepository.class);
        SujetRepository sujets = mock(SujetRepository.class);
        PostulerRepository postulers = mock(PostulerRepository.class);
        CommissionSelectionRepository selections = mock(CommissionSelectionRepository.class);
        CommissionSelectionWorkflowRepository workflows =
                mock(CommissionSelectionWorkflowRepository.class);
        ExaminerRepository examiners = mock(ExaminerRepository.class);
        NotificationRepository notifications = mock(NotificationRepository.class);

        Professeur professeur = new Professeur();
        professeur.setId(7L);
        Sujet sujet = new Sujet();
        sujet.setId(8L);
        sujet.setProfesseur(professeur);
        Commission commission = new Commission();
        commission.setId(9L);
        commission.setProfesseurs(Set.of(professeur));

        when(currentUser.getCurrentProfesseur()).thenReturn(professeur);
        when(commissions.findById(9L)).thenReturn(Optional.of(commission));
        when(sujets.findById(8L)).thenReturn(Optional.of(sujet));
        when(examiners.findByCommissionId(9L)).thenReturn(List.of(evaluationPour(sujet)));
        CommissionSelectionWorkflow workflow = new CommissionSelectionWorkflow();
        workflow.setVerrouillee(true);
        when(workflows.findByCommissionIdAndSujetIdForUpdate(9L, 8L))
                .thenReturn(Optional.of(workflow));

        CommissionWorkflowService service = new CommissionWorkflowService(
                currentUser, commissions, sujets, postulers, selections, workflows,
                examiners, notifications);

        assertThrows(BusinessException.class,
                () -> service.enregistrerSelection(
                        9L, 8L, new SelectionRequest(List.of(21L))));
    }

    @Test
    void accepteUneSelectionAvecZeroCandidat() {
        CurrentUserService currentUser = mock(CurrentUserService.class);
        CommissionRepository commissions = mock(CommissionRepository.class);
        SujetRepository sujets = mock(SujetRepository.class);
        PostulerRepository postulers = mock(PostulerRepository.class);
        CommissionSelectionRepository selections = mock(CommissionSelectionRepository.class);
        CommissionSelectionWorkflowRepository workflows =
                mock(CommissionSelectionWorkflowRepository.class);
        ExaminerRepository examiners = mock(ExaminerRepository.class);
        NotificationRepository notifications = mock(NotificationRepository.class);

        Professeur professeur = new Professeur();
        professeur.setId(7L);
        Sujet sujet = new Sujet();
        sujet.setId(8L);
        sujet.setProfesseur(professeur);
        Commission commission = new Commission();
        commission.setId(9L);
        commission.setProfesseurs(Set.of(professeur));

        when(currentUser.getCurrentProfesseur()).thenReturn(professeur);
        when(commissions.findById(9L)).thenReturn(Optional.of(commission));
        when(sujets.findById(8L)).thenReturn(Optional.of(sujet));
        when(examiners.findByCommissionId(9L)).thenReturn(List.of(evaluationPour(sujet)));
        when(selections.existsByCommissionIdAndSujetIdAndVerrouilleeTrue(9L, 8L))
                .thenReturn(false);
        CommissionSelectionWorkflow workflow = new CommissionSelectionWorkflow();
        workflow.setVerrouillee(false);
        when(workflows.findByCommissionIdAndSujetIdForUpdate(9L, 8L))
                .thenReturn(Optional.of(workflow));
        when(workflows.findByCommissionIdAndSujetId(9L, 8L))
                .thenReturn(Optional.of(workflow));
        when(postulers.findBySujetProfesseurId(7L)).thenReturn(List.of());
        when(selections.findByCommissionIdAndSujetId(9L, 8L)).thenReturn(List.of());

        CommissionWorkflowService service = new CommissionWorkflowService(
                currentUser, commissions, sujets, postulers, selections, workflows,
                examiners, notifications);

        service.enregistrerSelection(9L, 8L, new SelectionRequest(List.of()));
    }

    @Test
    void verrouilleLaSelectionMemeQuandAucunCandidatNePostule() {
        CurrentUserService currentUser = mock(CurrentUserService.class);
        CommissionRepository commissions = mock(CommissionRepository.class);
        SujetRepository sujets = mock(SujetRepository.class);
        PostulerRepository postulers = mock(PostulerRepository.class);
        CommissionSelectionRepository selections = mock(CommissionSelectionRepository.class);
        CommissionSelectionWorkflowRepository workflows =
                mock(CommissionSelectionWorkflowRepository.class);
        ExaminerRepository examiners = mock(ExaminerRepository.class);
        NotificationRepository notifications = mock(NotificationRepository.class);

        Professeur professeur = new Professeur();
        professeur.setId(7L);
        Sujet sujet = new Sujet();
        sujet.setId(8L);
        sujet.setProfesseur(professeur);
        Commission commission = new Commission();
        commission.setId(9L);
        commission.setProfesseurs(Set.of(professeur));
        CommissionSelectionWorkflow workflow = new CommissionSelectionWorkflow();
        workflow.setVerrouillee(false);

        when(currentUser.getCurrentProfesseur()).thenReturn(professeur);
        when(commissions.findById(9L)).thenReturn(Optional.of(commission));
        when(sujets.findById(8L)).thenReturn(Optional.of(sujet));
        when(workflows.findByCommissionIdAndSujetIdForUpdate(9L, 8L))
                .thenReturn(Optional.of(workflow));
        when(workflows.findByCommissionIdAndSujetId(9L, 8L))
                .thenReturn(Optional.of(workflow));
        when(workflows.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
        when(selections.existsByCommissionIdAndSujetIdAndVerrouilleeTrue(9L, 8L))
                .thenReturn(false);
        when(selections.findByCommissionIdAndSujetId(9L, 8L)).thenReturn(List.of());
        when(postulers.findBySujetProfesseurId(7L)).thenReturn(List.of());
        when(examiners.findByCommissionId(9L)).thenReturn(List.of(evaluationPour(sujet)));

        CommissionWorkflowService service = new CommissionWorkflowService(
                currentUser, commissions, sujets, postulers, selections, workflows,
                examiners, notifications);

        var result = service.validerEtNotifier(9L, 8L);

        assertTrue(result.verrouillee());
        assertTrue(result.candidats().isEmpty());
        verify(notifications, never()).save(any());
        verify(workflows).save(workflow);
        assertTrue(workflow.getVerrouillee());
    }

    @ParameterizedTest
    @ValueSource(booleans = {false, true})
    void creeUneConvocationIdempotenteEtVerrouilleApresValidation(
            boolean notificationExistante) {
        CurrentUserService currentUser = mock(CurrentUserService.class);
        CommissionRepository commissions = mock(CommissionRepository.class);
        SujetRepository sujets = mock(SujetRepository.class);
        PostulerRepository postulers = mock(PostulerRepository.class);
        CommissionSelectionRepository selections = mock(CommissionSelectionRepository.class);
        CommissionSelectionWorkflowRepository workflows =
                mock(CommissionSelectionWorkflowRepository.class);
        ExaminerRepository examiners = mock(ExaminerRepository.class);
        NotificationRepository notifications = mock(NotificationRepository.class);

        Professeur professeur = new Professeur();
        professeur.setId(7L);
        Sujet sujet = new Sujet();
        sujet.setId(8L);
        sujet.setProfesseur(professeur);
        Commission commission = new Commission();
        commission.setId(9L);
        commission.setProfesseurs(Set.of(professeur));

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

        CommissionSelection selection = new CommissionSelection();
        selection.setCommission(commission);
        selection.setSujet(sujet);
        selection.setCandidat(candidat);
        selection.setSelected(true);
        Examiner evaluation = evaluationPour(sujet);
        evaluation.setCommission(commission);
        evaluation.setCandidat(candidat);
        CommissionSelectionWorkflow workflow = new CommissionSelectionWorkflow();

        when(currentUser.getCurrentProfesseur()).thenReturn(professeur);
        when(commissions.findById(9L)).thenReturn(Optional.of(commission));
        when(sujets.findById(8L)).thenReturn(Optional.of(sujet));
        when(examiners.findByCommissionId(9L)).thenReturn(List.of(evaluation));
        when(workflows.findByCommissionIdAndSujetIdForUpdate(9L, 8L))
                .thenReturn(Optional.of(workflow));
        when(workflows.findByCommissionIdAndSujetId(9L, 8L))
                .thenReturn(Optional.of(workflow));
        when(selections.existsByCommissionIdAndSujetIdAndVerrouilleeTrue(9L, 8L))
                .thenReturn(false);
        when(selections.findByCommissionIdAndSujetId(9L, 8L))
                .thenReturn(List.of(selection));
        when(selections.save(selection)).thenReturn(selection);
        // Un candidat arrivé après la création de la commission, et non retenu
        Candidat tardif = new Candidat();
        tardif.setId(22L);
        tardif.setUser(candidatUser);
        Postuler candidatureTardive = new Postuler();
        candidatureTardive.setCandidat(tardif);
        candidatureTardive.setSujet(sujet);
        when(postulers.findBySujetProfesseurId(7L)).thenReturn(List.of(candidature, candidatureTardive));
        when(notifications.existsByCandidatIdAndCommissionIdAndSujetIdAndType(
                21L, 9L, 8L, "CONVOCATION_ENTRETIEN")).thenReturn(notificationExistante);
        when(notifications.existsByCandidatIdAndCommissionIdAndSujetIdAndType(
                21L, 9L, 8L, "ENTRETIEN")).thenReturn(false);
        when(notifications.creerConvocationSiAbsente(21L, 9L, 8L)).thenReturn(1);

        CommissionWorkflowService service = new CommissionWorkflowService(
                currentUser, commissions, sujets, postulers, selections, workflows,
                examiners, notifications);

        SelectionDto result = service.validerEtNotifier(9L, 8L);
        service.validerEtNotifier(9L, 8L);

        assertTrue(result.verrouillee());
        assertEquals(2, result.candidats().size());
        assertTrue(result.candidats().get(0).notificationCreee());
        assertEquals("CREEE", result.candidats().get(0).notificationEtat());
        assertEquals(!notificationExistante,
                result.candidats().get(0).notificationDate() != null);
        verify(notifications, times(notificationExistante ? 0 : 1))
                .creerConvocationSiAbsente(21L, 9L, 8L);
        verify(notifications, never()).save(any());
        verify(examiners).save(org.mockito.ArgumentMatchers.argThat(
                (Examiner e) -> e.getCandidat().getId().equals(22L) && e.getDecision() == null));
        assertTrue(selection.getVerrouillee());
        assertTrue(workflow.getVerrouillee());
    }

    private Examiner evaluationPour(Sujet sujet) {
        Candidat candidat = new Candidat();
        candidat.setId(21L);
        Examiner examiner = new Examiner();
        examiner.setCandidat(candidat);
        examiner.setSujet(sujet);
        return examiner;
    }
}
