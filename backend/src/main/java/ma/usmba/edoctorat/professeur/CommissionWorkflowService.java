package ma.usmba.edoctorat.professeur;

import ma.usmba.edoctorat.common.BusinessException;
import ma.usmba.edoctorat.common.ResourceNotFoundException;
import ma.usmba.edoctorat.entity.*;
import ma.usmba.edoctorat.professeur.dto.SelectionDto;
import ma.usmba.edoctorat.professeur.dto.SelectionRequest;
import ma.usmba.edoctorat.repository.*;
import ma.usmba.edoctorat.security.CurrentUserService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class CommissionWorkflowService {

    private final CurrentUserService currentUserService;
    private final CommissionRepository commissionRepository;
    private final SujetRepository sujetRepository;
    private final PostulerRepository postulerRepository;
    private final CommissionSelectionRepository selectionRepository;
    private final CommissionSelectionWorkflowRepository workflowRepository;
    private final ExaminerRepository examinerRepository;
    private final NotificationRepository notificationRepository;

    public CommissionWorkflowService(CurrentUserService currentUserService,
                                     CommissionRepository commissionRepository,
                                     SujetRepository sujetRepository,
                                     PostulerRepository postulerRepository,
                                     CommissionSelectionRepository selectionRepository,
                                     CommissionSelectionWorkflowRepository workflowRepository,
                                     ExaminerRepository examinerRepository,
                                     NotificationRepository notificationRepository) {
        this.currentUserService = currentUserService;
        this.commissionRepository = commissionRepository;
        this.sujetRepository = sujetRepository;
        this.postulerRepository = postulerRepository;
        this.selectionRepository = selectionRepository;
        this.workflowRepository = workflowRepository;
        this.examinerRepository = examinerRepository;
        this.notificationRepository = notificationRepository;
    }

    private Commission commissionAutorisee(Long commissionId) {
        Professeur professeur = currentUserService.getCurrentProfesseur();
        return commissionRepository.findById(commissionId)
                .filter(c -> c.getProfesseurs().stream()
                        .anyMatch(p -> p.getId().equals(professeur.getId())))
                .orElseThrow(() -> new BusinessException(HttpStatus.FORBIDDEN,
                        "Cette commission ne vous est pas attribuee"));
    }

    private Sujet sujetAutorise(Long sujetId, Commission commission) {
        Sujet sujet = sujetRepository.findById(sujetId)
                .orElseThrow(() -> ResourceNotFoundException.of("Sujet", sujetId));
        boolean associeeALaCommission = examinerRepository.findByCommissionId(commission.getId())
                .stream().anyMatch(examiner -> examiner.getSujet().getId().equals(sujetId));
        if (!associeeALaCommission) {
            throw new BusinessException(HttpStatus.FORBIDDEN,
                    "Ce sujet n'est pas associe a cette commission");
        }
        return sujet;
    }

    @Transactional
    public SelectionDto candidatsSelection(Long commissionId, Long sujetId) {
        Commission commission = commissionAutorisee(commissionId);
        Sujet sujet = sujetAutorise(sujetId, commission);
        CommissionSelectionWorkflow workflow = obtenirWorkflow(commission, sujet, false);

        Map<Long, CommissionSelection> selections = selectionRepository
                .findByCommissionIdAndSujetId(commissionId, sujetId).stream()
                .collect(Collectors.toMap(s -> s.getCandidat().getId(), s -> s));
        Map<Long, Examiner> evaluations = evaluationsParCandidat(commissionId, sujetId);

        List<Postuler> postulants = postulerRepository.findBySujetProfesseurId(
                        sujet.getProfesseur().getId()).stream()
                .filter(p -> p.getSujet().getId().equals(sujetId))
                .toList();

        boolean verrouillee = selectionRepository
                .existsByCommissionIdAndSujetIdAndVerrouilleeTrue(commissionId, sujetId);

        List<SelectionDto.CandidatSelectionDto> candidats = postulants.stream()
                .sorted(Comparator.comparing((Postuler p) -> {
                    var evaluation = evaluations.get(p.getCandidat().getId());
                    return evaluation == null || evaluation.getNoteDossier() == null
                            ? Float.NEGATIVE_INFINITY
                            : evaluation.getNoteDossier();
                }).reversed())
                .map(p -> {
                    Candidat candidat = p.getCandidat();
                    CommissionSelection selection = selections.get(candidat.getId());
                    Examiner evaluation = evaluations.get(candidat.getId());
                    return new SelectionDto.CandidatSelectionDto(
                            candidat.getId(),
                            candidat.getCne(),
                            candidat.getUser().getLastName(),
                            candidat.getUser().getFirstName(),
                            evaluation == null ? null : evaluation.getNoteDossier(),
                            evaluation == null ? null : evaluation.getDecision(),
                            selection != null && Boolean.TRUE.equals(selection.getSelected()),
                            true,
                            selection != null && Boolean.TRUE.equals(selection.getNotificationCreee()),
                            selection == null ? null : selection.getNotificationEtat(),
                            selection == null ? null : selection.getNotificationDate());
                })
                .toList();

        return new SelectionDto(commissionId, sujetId,
                Boolean.TRUE.equals(workflow.getVerrouillee()) || verrouillee, candidats);
    }

    @Transactional
    public SelectionDto enregistrerSelection(Long commissionId, Long sujetId,
                                             SelectionRequest request) {
        Commission commission = commissionAutorisee(commissionId);
        Sujet sujet = sujetAutorise(sujetId, commission);
        CommissionSelectionWorkflow workflow = obtenirWorkflow(commission, sujet, true);
        if (Boolean.TRUE.equals(workflow.getVerrouillee())
                || selectionRepository.existsByCommissionIdAndSujetIdAndVerrouilleeTrue(
                commissionId, sujetId)) {
            throw new BusinessException(HttpStatus.CONFLICT,
                    "La selection est verrouillee apres validation");
        }

        Set<Long> ids = new HashSet<>(request.candidatIds());
        Set<Long> eligibles = postulerRepository.findBySujetProfesseurId(
                        sujet.getProfesseur().getId()).stream()
                .filter(p -> p.getSujet().getId().equals(sujetId))
                .map(p -> p.getCandidat().getId())
                .collect(Collectors.toSet());
        if (!eligibles.containsAll(ids)) {
            throw new BusinessException(HttpStatus.BAD_REQUEST,
                    "Un candidat selectionne n'a pas postule au sujet");
        }

        Map<Long, CommissionSelection> existantes = selectionRepository
                .findByCommissionIdAndSujetId(commissionId, sujetId).stream()
                .collect(Collectors.toMap(s -> s.getCandidat().getId(), s -> s));

        for (Long candidatId : eligibles) {
            Candidat candidat = postulerRepository.findBySujetProfesseurId(
                            sujet.getProfesseur().getId()).stream()
                    .filter(p -> p.getSujet().getId().equals(sujetId)
                            && p.getCandidat().getId().equals(candidatId))
                    .findFirst().orElseThrow().getCandidat();
            CommissionSelection selection = existantes.computeIfAbsent(candidatId, id -> {
                CommissionSelection nouvelle = new CommissionSelection();
                nouvelle.setCommission(commission);
                nouvelle.setSujet(sujet);
                nouvelle.setCandidat(candidat);
                nouvelle.setSelected(false);
                nouvelle.setVerrouillee(false);
                nouvelle.setNotificationCreee(false);
                return nouvelle;
            });
            selection.setSelected(ids.contains(candidatId));
            selectionRepository.save(selection);
        }
        return candidatsSelection(commissionId, sujetId);
    }

    @Transactional
    public SelectionDto validerEtNotifier(Long commissionId, Long sujetId) {
        Commission commission = commissionAutorisee(commissionId);
        Sujet sujet = sujetAutorise(sujetId, commission);
        CommissionSelectionWorkflow workflow = obtenirWorkflow(commission, sujet, true);
        if (Boolean.TRUE.equals(workflow.getVerrouillee())
                || selectionRepository.existsByCommissionIdAndSujetIdAndVerrouilleeTrue(
                commissionId, sujetId)) {
            return candidatsSelection(commissionId, sujetId);
        }

        List<CommissionSelection> selections = selectionRepository
                .findByCommissionIdAndSujetId(commissionId, sujetId);
        List<Postuler> candidatures = postulerRepository.findBySujetProfesseurId(
                        sujet.getProfesseur().getId()).stream()
                .filter(p -> p.getSujet().getId().equals(sujetId))
                .toList();
        Set<Long> eligibles = candidatures.stream()
                .map(p -> p.getCandidat().getId())
                .collect(Collectors.toSet());

        LocalDateTime maintenant = LocalDateTime.now();
        Map<Long, Examiner> evaluations = evaluationsParCandidat(commissionId, sujetId);
        for (CommissionSelection selection : selections) {
            if (!Boolean.TRUE.equals(selection.getSelected())) continue;
            if (!eligibles.contains(selection.getCandidat().getId())) {
                throw new BusinessException(HttpStatus.CONFLICT,
                        "Un candidat n'est plus eligible");
            }
            Examiner examiner = evaluations.computeIfAbsent(selection.getCandidat().getId(), id -> {
                        Examiner nouveau = new Examiner();
                        nouveau.setCommission(commission);
                        nouveau.setSujet(sujet);
                        nouveau.setCandidat(selection.getCandidat());
                        nouveau.setPublier(false);
                        nouveau.setValider(false);
                        return nouveau;
                    });
            examinerRepository.save(examiner);

            boolean notificationExistante =
                    notificationRepository.existsByCandidatIdAndCommissionIdAndSujetIdAndType(
                            selection.getCandidat().getId(), commissionId, sujetId,
                            "CONVOCATION_ENTRETIEN")
                    || notificationRepository.existsByCandidatIdAndCommissionIdAndSujetIdAndType(
                            selection.getCandidat().getId(), commissionId, sujetId, "ENTRETIEN");
            if (!notificationExistante) {
                int notificationCreee = notificationRepository.creerConvocationSiAbsente(
                        selection.getCandidat().getId(), commissionId, sujetId);
                if (notificationCreee > 0) {
                    selection.setNotificationDate(maintenant);
                }
            }
            selection.setNotificationCreee(true);
            selection.setNotificationEtat("CREEE");
        }
        // Les candidats non retenus gardent une évaluation, même s'ils ont postulé après la création
        // de la commission : sans elle, impossible d'enregistrer un dossier rejeté.
        for (Postuler candidature : candidatures) {
            if (evaluations.containsKey(candidature.getCandidat().getId())) continue;
            Examiner enAttente = new Examiner();
            enAttente.setCommission(commission);
            enAttente.setSujet(sujet);
            enAttente.setCandidat(candidature.getCandidat());
            enAttente.setPublier(false);
            enAttente.setValider(false);
            examinerRepository.save(enAttente);
        }
        for (CommissionSelection selection : selections) {
            selection.setVerrouillee(true);
            selectionRepository.save(selection);
        }
        workflow.setVerrouillee(true);
        workflowRepository.save(workflow);
        return candidatsSelection(commissionId, sujetId);
    }

    private Map<Long, Examiner> evaluationsParCandidat(Long commissionId, Long sujetId) {
        return examinerRepository.findByCommissionId(commissionId).stream()
                .filter(e -> e.getSujet().getId().equals(sujetId))
                .collect(Collectors.toMap(
                        e -> e.getCandidat().getId(),
                        e -> e,
                        (premiere, ignored) -> premiere));
    }

    private CommissionSelectionWorkflow obtenirWorkflow(Commission commission, Sujet sujet,
                                                          boolean verrouiller) {
        workflowRepository.creerSiAbsent(commission.getId(), sujet.getId());
        var existing = verrouiller
                ? workflowRepository.findByCommissionIdAndSujetIdForUpdate(
                        commission.getId(), sujet.getId())
                : workflowRepository.findByCommissionIdAndSujetId(
                        commission.getId(), sujet.getId());
        return existing.orElseThrow(() -> new IllegalStateException(
                "L'etat de selection n'a pas pu etre initialise"));
    }
}
