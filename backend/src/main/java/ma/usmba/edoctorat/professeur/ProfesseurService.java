package ma.usmba.edoctorat.professeur;

import ma.usmba.edoctorat.common.BusinessException;
import ma.usmba.edoctorat.common.Decision;
import ma.usmba.edoctorat.common.OffsetPageRequest;
import ma.usmba.edoctorat.common.PageResponse;
import ma.usmba.edoctorat.common.PeriodeService;
import ma.usmba.edoctorat.common.ResourceNotFoundException;
import ma.usmba.edoctorat.common.PdfReport;
import ma.usmba.edoctorat.commission.dto.CommissionDto;
import ma.usmba.edoctorat.entity.*;
import ma.usmba.edoctorat.pole.dto.CandidatureDto;
import ma.usmba.edoctorat.pole.dto.CandidatRefDto;
import ma.usmba.edoctorat.pole.dto.InscriptionPoleDto;
import ma.usmba.edoctorat.pole.dto.ResultatCandidatDto;
import ma.usmba.edoctorat.publics.dto.ProfesseurRefDto;
import ma.usmba.edoctorat.publics.dto.RefDto;
import ma.usmba.edoctorat.professeur.dto.ExaminerRequest;
import ma.usmba.edoctorat.professeur.dto.SujetDto;
import ma.usmba.edoctorat.professeur.dto.SujetRequest;
import ma.usmba.edoctorat.professeur.dto.DossierCandidatDto;
import ma.usmba.edoctorat.repository.*;
import ma.usmba.edoctorat.security.CurrentUserService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
@Transactional(readOnly = true)
public class ProfesseurService {

    private static final Set<String> DECISIONS = Set.of(Decision.LISTE_PRINCIPALE, Decision.LISTE_ATTENTE,
            Decision.NON_RETENU, Decision.REJETE, Decision.ABSENT);

    /** Mot cherche dans le calendrier du pole : « Proposition des sujets ». */
    public static final String PERIODE_SUJETS = "proposition";

    private final CurrentUserService currentUserService;
    private final SujetRepository sujetRepository;
    private final FormationDoctoraleRepository formationRepository;
    private final ProfesseurRepository professeurRepository;
    private final CommissionRepository commissionRepository;
    private final PostulerRepository postulerRepository;
    private final ExaminerRepository examinerRepository;
    private final InscriptionRepository inscriptionRepository;
    private final NotificationRepository notificationRepository;
    private final CommissionSelectionRepository selectionRepository;
    private final CommissionSelectionWorkflowRepository workflowRepository;
    private final CandidatRepository candidatRepository;
    private final DiplomeRepository diplomeRepository;
    private final AnnexeRepository annexeRepository;
    private final LaboratoireRepository laboratoireRepository;
    private final PeriodeService periodeService;

    public ProfesseurService(CurrentUserService currentUserService,
                             SujetRepository sujetRepository,
                             FormationDoctoraleRepository formationRepository,
                             ProfesseurRepository professeurRepository,
                             CommissionRepository commissionRepository,
                             PostulerRepository postulerRepository,
                             ExaminerRepository examinerRepository,
                             InscriptionRepository inscriptionRepository,
                             NotificationRepository notificationRepository,
                             CommissionSelectionRepository selectionRepository,
                             CommissionSelectionWorkflowRepository workflowRepository,
                             CandidatRepository candidatRepository,
                             DiplomeRepository diplomeRepository,
                             AnnexeRepository annexeRepository,
                             LaboratoireRepository laboratoireRepository,
                             PeriodeService periodeService) {
        this.currentUserService = currentUserService;
        this.sujetRepository = sujetRepository;
        this.formationRepository = formationRepository;
        this.professeurRepository = professeurRepository;
        this.commissionRepository = commissionRepository;
        this.postulerRepository = postulerRepository;
        this.examinerRepository = examinerRepository;
        this.inscriptionRepository = inscriptionRepository;
        this.notificationRepository = notificationRepository;
        this.selectionRepository = selectionRepository;
        this.workflowRepository = workflowRepository;
        this.candidatRepository = candidatRepository;
        this.diplomeRepository = diplomeRepository;
        this.annexeRepository = annexeRepository;
        this.laboratoireRepository = laboratoireRepository;
        this.periodeService = periodeService;
    }

    private Professeur professeurCourant() {
        return currentUserService.getCurrentProfesseur();
    }

    public PageResponse<SujetDto> sujets(Integer limit, Integer offset) {
        Professeur professeur = professeurCourant();
        List<Sujet> sujets = sujetRepository.findByProfesseurIdOrCoDirecteurId(
                professeur.getId(), professeur.getId());
        Page<Sujet> page = pageList(sujets, limit, offset);
        return PageResponse.of(page.map(s -> SujetDto.pourProfesseur(s, professeur.getId())));
    }

    /** Detail d'un sujet dont le professeur connecte est directeur ou co-directeur. */
    public SujetDto sujet(Long id) {
        Professeur professeur = professeurCourant();
        return sujetRepository.findById(id)
                .filter(s -> s.getProfesseur().getId().equals(professeur.getId())
                        || (s.getCoDirecteur() != null
                        && s.getCoDirecteur().getId().equals(professeur.getId())))
                .map(s -> SujetDto.pourProfesseur(s, professeur.getId()))
                .orElseThrow(() -> ResourceNotFoundException.of("Sujet", id));
    }

    @Transactional
    public SujetDto creerSujet(SujetRequest request) {
        periodeService.verifier(PERIODE_SUJETS);
        Professeur professeur = professeurCourant();
        Sujet sujet = new Sujet();
        appliquerSujet(sujet, request, professeur);
        return SujetDto.from(sujetRepository.save(sujet));
    }

    @Transactional
    public SujetDto modifierSujet(Long id, SujetRequest request) {
        periodeService.verifier(PERIODE_SUJETS);
        Professeur professeur = professeurCourant();
        Sujet sujet = sujetAutorise(id, professeur);
        appliquerSujet(sujet, request, professeur);
        return SujetDto.from(sujetRepository.save(sujet));
    }

    @Transactional
    public void supprimerSujet(Long id) {
        periodeService.verifier(PERIODE_SUJETS);
        Professeur professeur = professeurCourant();
        Sujet sujet = sujetAutorise(id, professeur);
        if (!postulerRepository.findBySujetProfesseurId(professeur.getId()).stream()
                .filter(p -> p.getSujet().getId().equals(id)).toList().isEmpty()) {
            throw new BusinessException(HttpStatus.CONFLICT, "Des candidatures sont associees a ce sujet");
        }
        sujetRepository.delete(sujet);
    }

    private Sujet sujetAutorise(Long id, Professeur professeur) {
        return sujetRepository.findById(id)
                .filter(s -> s.getProfesseur().getId().equals(professeur.getId()))
                .orElseThrow(() -> ResourceNotFoundException.of("Sujet", id));
    }

    private void appliquerSujet(Sujet sujet, SujetRequest request, Professeur professeur) {
        FormationDoctorale formation = formationRepository.findById(request.formationDoctoraleId())
                .orElseThrow(() -> ResourceNotFoundException.of("Formation doctorale", request.formationDoctoraleId()));
        Professeur coDirecteur = null;
        if (request.coDirecteurId() != null) {
            coDirecteur = professeurRepository.findById(request.coDirecteurId())
                    .orElseThrow(() -> ResourceNotFoundException.of("Professeur", request.coDirecteurId()));
            if (coDirecteur.getId().equals(professeur.getId())) {
                throw new BusinessException("Le co-directeur doit etre different du directeur du sujet");
            }
        }
        sujet.setTitre(request.titre().trim());
        sujet.setDescription(request.description());
        sujet.setFormationDoctorale(formation);
        sujet.setCoDirecteur(coDirecteur);
        sujet.setProfesseur(professeur);
        // "publier" n'est jamais modifie ici : seul le directeur de pole publie les sujets
    }

    /** Professeurs proposables comme co-directeur : tous, sauf le professeur connecte. */
    public PageResponse<ProfesseurRefDto> professeurs(Integer limit, Integer offset) {
        Professeur professeur = professeurCourant();
        List<ProfesseurRefDto> professeurs = professeurRepository.findAll().stream()
                .filter(p -> !p.getId().equals(professeur.getId()))
                .map(ProfesseurRefDto::from)
                .sorted(Comparator.comparing(ProfesseurRefDto::nom, String.CASE_INSENSITIVE_ORDER)
                        .thenComparing(ProfesseurRefDto::prenom, String.CASE_INSENSITIVE_ORDER)
                        .thenComparing(ProfesseurRefDto::id))
                .toList();
        return PageResponse.of(pageList(professeurs, limit, offset));
    }

    public PageResponse<CommissionDto> commissions(Integer limit, Integer offset) {
        Professeur professeur = professeurCourant();
        List<Commission> commissions = commissionRepository.findByProfesseursId(professeur.getId());
        Page<Commission> page = pageList(commissions, limit, offset);
        return PageResponse.of(page.map(c -> CommissionDto.from(c,
                examinerRepository.findByCommissionId(c.getId()).stream()
                        .map(e -> e.getSujet()).distinct()
                        .map(s -> new RefDto(s.getId(), s.getTitre())).toList())));
    }

    public PageResponse<CandidatureDto> candidats(Integer limit, Integer offset) {
        Professeur professeur = professeurCourant();
        List<Postuler> candidatures = postulerRepository.findBySujetProfesseurIdOrSujetCoDirecteurId(
                professeur.getId(), professeur.getId());
        Page<Postuler> page = pageList(candidatures, limit, offset);
        return PageResponse.of(page.map(p -> new CandidatureDto(
                p.getId(),
                CandidatRefDto.from(p.getCandidat()),
                new RefDto(p.getSujet().getId(), p.getSujet().getTitre()),
                p.getSujet().getProfesseur().getUser().getLastName() + " "
                        + p.getSujet().getProfesseur().getUser().getFirstName(),
                examinerRepository.findFirstByCandidatIdAndSujetId(
                        p.getCandidat().getId(), p.getSujet().getId())
                        .map(ma.usmba.edoctorat.pole.dto.ResultatDto::from)
                        .orElse(null)
        )));
    }

    public PageResponse<InscriptionPoleDto> inscrits(Integer limit, Integer offset) {
        Professeur professeur = professeurCourant();
        List<Inscription> inscriptions = inscriptionRepository
                .findBySujetProfesseurIdOrSujetCoDirecteurId(professeur.getId(), professeur.getId());
        Page<Inscription> page = pageList(inscriptions, limit, offset);
        return PageResponse.of(page.map(InscriptionPoleDto::from));
    }

    public PageResponse<ResultatCandidatDto> examiner(Long commissionId, Long sujetId,
                                                       Integer limit, Integer offset) {
        Professeur professeur = professeurCourant();
        List<Examiner> resultats;
        if (commissionId == null) {
            resultats = examinerRepository.findByCommissionProfesseursId(professeur.getId());
        } else {
            Commission commission = commissionRepository.findById(commissionId)
                    .filter(c -> c.getProfesseurs().stream()
                            .anyMatch(membre -> membre.getId().equals(professeur.getId())))
                    .orElseThrow(() -> new BusinessException(HttpStatus.FORBIDDEN,
                            "Cette commission ne vous est pas attribuee"));
            resultats = examinerRepository.findByCommissionId(commission.getId());
        }
        if (sujetId != null) {
            resultats = resultats.stream()
                    .filter(e -> e.getSujet().getId().equals(sujetId))
                    .toList();
        }
        Page<Examiner> page = pageList(resultats, limit, offset);
        return PageResponse.of(page.map(ResultatCandidatDto::from));
    }

    @Transactional
    public ResultatCandidatDto modifierEvaluation(Long id, ExaminerRequest request) {
        Professeur professeur = professeurCourant();
        Examiner examiner = examinerRepository.findById(id)
                .filter(e -> e.getCommission().getProfesseurs().stream()
                        .anyMatch(p -> p.getId().equals(professeur.getId())))
                .orElseThrow(() -> ResourceNotFoundException.of("Evaluation", id));
        if (Boolean.TRUE.equals(request.valider())) {
            throw new BusinessException(HttpStatus.FORBIDDEN,
                    "Seul le directeur du laboratoire valide les resultats");
        }
        String decision = request.decision() == null
                ? examiner.getDecision() : request.decision().trim().toUpperCase(Locale.ROOT);
        if (request.decision() != null && !DECISIONS.contains(decision)) {
            throw new BusinessException("Decision invalide : LP, LA, AUCUN, REJETE ou ABSENT");
        }
        if (Decision.REJETE.equals(decision)) {
            verifierNonConvoque(examiner);
        } else {
            verifierEvaluationConvoquee(examiner);
        }
        if (Boolean.TRUE.equals(examiner.getValider())
                && (request.noteDossier() != null || request.noteEntretien() != null
                || request.noteEcrite() != null || request.langueDossier() != null
                || request.langueEntretien() != null || request.decision() != null
                || Boolean.FALSE.equals(request.valider()))) {
            throw new BusinessException(HttpStatus.CONFLICT,
                    "Cette evaluation est definitive et ne peut plus etre modifiee");
        }
        boolean sansEntretien = Decision.REJETE.equals(decision) || Decision.ABSENT.equals(decision);
        if (sansEntretien && (request.noteEntretien() != null || request.noteEcrite() != null
                || request.langueEntretien() != null)) {
            throw new BusinessException(
                    "Un candidat rejete ou absent n'a ni note d'entretien, ni note ecrite, ni langue d'entretien");
        }
        if (request.noteDossier() != null) examiner.setNoteDossier(request.noteDossier());
        if (request.noteEntretien() != null) examiner.setNoteEntretien(request.noteEntretien());
        if (request.noteEcrite() != null) examiner.setNoteEcrite(request.noteEcrite());
        if (request.langueDossier() != null) examiner.setLangueDossier(request.langueDossier().trim());
        if (request.langueEntretien() != null) examiner.setLangueEntretien(request.langueEntretien().trim());
        if (sansEntretien) {
            examiner.setNoteEntretien(null);
            examiner.setNoteEcrite(null);
            examiner.setLangueEntretien(null);
        }
        examiner.setDecision(decision);
        return ResultatCandidatDto.from(examinerRepository.save(examiner));
    }

    /** REJETE = dossier refuse : la selection est validee et le candidat n'en fait pas partie. */
    private void verifierNonConvoque(Examiner examiner) {
        Long commissionId = examiner.getCommission().getId();
        Long sujetId = examiner.getSujet().getId();
        boolean selectionValidee = workflowRepository
                .findByCommissionIdAndSujetId(commissionId, sujetId)
                .map(CommissionSelectionWorkflow::getVerrouillee)
                .orElse(false);
        if (!selectionValidee) {
            throw new BusinessException(HttpStatus.CONFLICT,
                    "La selection doit etre validee avant de rejeter un dossier");
        }
        boolean convoque = selectionRepository
                .findByCommissionIdAndSujetIdAndCandidatId(commissionId, sujetId, examiner.getCandidat().getId())
                .map(s -> Boolean.TRUE.equals(s.getSelected()))
                .orElse(false);
        if (convoque) {
            throw new BusinessException(HttpStatus.CONFLICT,
                    "Ce candidat est convoque : choisir AUCUN (non retenu) ou ABSENT au lieu de REJETE");
        }
    }

    private void verifierEvaluationConvoquee(Examiner examiner) {
        Long commissionId = examiner.getCommission().getId();
        Long sujetId = examiner.getSujet().getId();
        Long candidatId = examiner.getCandidat().getId();
        CommissionSelection selection = selectionRepository
                .findByCommissionIdAndSujetIdAndCandidatId(commissionId, sujetId, candidatId)
                .filter(s -> Boolean.TRUE.equals(s.getSelected()))
                .orElseThrow(() -> new BusinessException(HttpStatus.CONFLICT,
                        "Le candidat doit etre selectionne pour cette commission"));
        boolean workflowVerrouille = workflowRepository
                .findByCommissionIdAndSujetId(commissionId, sujetId)
                .map(CommissionSelectionWorkflow::getVerrouillee)
                .orElse(false);
        if (!workflowVerrouille || !Boolean.TRUE.equals(selection.getNotificationCreee())) {
            throw new BusinessException(HttpStatus.CONFLICT,
                    "La selection doit etre validee et la convocation creee avant l'evaluation");
        }
    }

    @Transactional
    public void envoyerNotification(Long examinerId) {
        Professeur professeur = professeurCourant();
        Examiner examiner = examinerRepository.findById(examinerId)
                .filter(e -> e.getCommission().getProfesseurs().stream()
                        .anyMatch(p -> p.getId().equals(professeur.getId()))
                        || (e.getCommission().getLabo() != null
                        && e.getCommission().getLabo().getDirecteur() != null
                        && e.getCommission().getLabo().getDirecteur().getId().equals(professeur.getId())))
                .orElseThrow(() -> ResourceNotFoundException.of("Evaluation", examinerId));
        CommissionSelection selection = selectionRepository
                .findByCommissionIdAndSujetIdAndCandidatId(
                        examiner.getCommission().getId(), examiner.getSujet().getId(),
                        examiner.getCandidat().getId())
                .filter(s -> Boolean.TRUE.equals(s.getSelected()))
                .orElseThrow(() -> new BusinessException(HttpStatus.CONFLICT,
                        "Le candidat doit etre selectionne pour cette commission"));
        boolean workflowVerrouille = workflowRepository
                .findByCommissionIdAndSujetId(
                        examiner.getCommission().getId(), examiner.getSujet().getId())
                .map(CommissionSelectionWorkflow::getVerrouillee)
                .orElse(false);
        if (!workflowVerrouille) {
            throw new BusinessException(HttpStatus.CONFLICT,
                    "La selection doit etre validee avant la creation de la convocation");
        }
        boolean notificationExistante =
                notificationRepository.existsByCandidatIdAndCommissionIdAndSujetIdAndType(
                        examiner.getCandidat().getId(), examiner.getCommission().getId(),
                        examiner.getSujet().getId(), "CONVOCATION_ENTRETIEN")
                || notificationRepository.existsByCandidatIdAndCommissionIdAndSujetIdAndType(
                        examiner.getCandidat().getId(), examiner.getCommission().getId(),
                        examiner.getSujet().getId(), "ENTRETIEN");
        if (!notificationExistante) {
            int notificationCreee = notificationRepository.creerConvocationSiAbsente(
                    examiner.getCandidat().getId(), examiner.getCommission().getId(),
                    examiner.getSujet().getId());
            if (notificationCreee > 0) {
                selection.setNotificationDate(LocalDateTime.now());
            }
        }
        selection.setNotificationCreee(true);
        selection.setNotificationEtat("CREEE");
        selectionRepository.save(selection);
    }

    public DossierCandidatDto dossierCandidat(Long candidatId) {
        Professeur professeur = professeurCourant();
        Candidat candidat = candidatRepository.findById(candidatId)
                .orElseThrow(() -> ResourceNotFoundException.of("Candidat", candidatId));

        List<Postuler> candidatures = postulerRepository.findByCandidatId(candidatId);
        boolean autoriseProfesseur = candidatures.stream()
                .anyMatch(p -> p.getSujet().getProfesseur().getId().equals(professeur.getId())
                        || (p.getSujet().getCoDirecteur() != null
                        && p.getSujet().getCoDirecteur().getId().equals(professeur.getId())));
        Set<Long> sujetsCandidat = candidatures.stream()
                .map(p -> p.getSujet().getId())
                .collect(java.util.stream.Collectors.toSet());
        boolean autoriseCommission = examinerRepository.findByCandidatId(candidatId).stream()
                .filter(e -> sujetsCandidat.contains(e.getSujet().getId()))
                .anyMatch(e -> e.getCommission().getProfesseurs().stream()
                        .anyMatch(membre -> membre.getId().equals(professeur.getId())));
        boolean autoriseDirecteur = laboratoireRepository.findByDirecteurId(professeur.getId())
                .map(laboratoire -> candidatures.stream()
                        .anyMatch(p -> p.getSujet().getProfesseur().getLabo() != null
                                && p.getSujet().getProfesseur().getLabo().getId().equals(laboratoire.getId())))
                .orElse(false);
        if (!autoriseProfesseur && !autoriseCommission && !autoriseDirecteur) {
            throw new BusinessException(HttpStatus.FORBIDDEN,
                    "Ce dossier n'est pas autorise pour votre role");
        }

        List<DossierCandidatDto.DiplomeDto> diplomes = diplomeRepository.findByCandidatId(candidatId).stream()
                .map(diplome -> new DossierCandidatDto.DiplomeDto(
                        diplome.getId(),
                        diplome.getIntitule(),
                        diplome.getType(),
                        diplome.getMention(),
                        diplome.getPays(),
                        diplome.getEtablissement(),
                        diplome.getSpecialite(),
                        diplome.getVille(),
                        diplome.getProvince(),
                        diplome.getMoyenGenerale(),
                        annexeRepository.findByDiplomeId(diplome.getId()).stream()
                                .map(annexe -> new DossierCandidatDto.AnnexeDto(
                                        annexe.getId(), annexe.getTypeAnnexe(),
                                        annexe.getTitre(), annexe.getPathFile()))
                                .toList()))
                .toList();

        return new DossierCandidatDto(
                candidat.getId(),
                candidat.getCne(),
                candidat.getCin(),
                candidat.getUser().getLastName(),
                candidat.getUser().getFirstName(),
                candidat.getUser().getEmail(),
                candidat.getTelCandidat(),
                candidat.getAdresse(),
                candidat.getEtatDossier(),
                candidat.getPathCv(),
                candidat.getPathPhoto(),
                diplomes);
    }

    public ResponseEntity<byte[]> pvSujet(Long sujetId) {
        return pvSujet(sujetId, null);
    }

    public ResponseEntity<byte[]> pvSujet(Long sujetId, Long commissionId) {
        Professeur professeur = professeurCourant();
        Sujet sujet = sujetRepository.findById(sujetId)
                .orElseThrow(() -> ResourceNotFoundException.of("Sujet", sujetId));
        boolean responsableDuSujet = sujet.getProfesseur() != null
                && (sujet.getProfesseur().getId().equals(professeur.getId())
                || (sujet.getCoDirecteur() != null
                && sujet.getCoDirecteur().getId().equals(professeur.getId())));

        List<Postuler> candidatures = postulerRepository
                .findBySujetProfesseurId(sujet.getProfesseur().getId()).stream()
                .filter(p -> p.getSujet().getId().equals(sujetId))
                .toList();
        List<Examiner> evaluationsDuSujet = new ArrayList<>();
        for (Postuler candidature : candidatures) {
            examinerRepository.findByCandidatId(candidature.getCandidat().getId()).stream()
                    .filter(e -> e.getSujet().getId().equals(sujetId))
                    .forEach(evaluationsDuSujet::add);
        }
        List<CommissionSelection> selectionsDuSujet = selectionRepository.findBySujetId(sujetId);
        List<CommissionSelectionWorkflow> workflowsDuSujet = workflowRepository.findBySujetId(sujetId);

        Set<Long> commissionsDuProfesseur = commissionRepository.findByProfesseursId(professeur.getId())
                .stream()
                .map(Commission::getId)
                .collect(java.util.stream.Collectors.toSet());
        examinerRepository.findByCommissionProfesseursId(professeur.getId()).stream()
                .filter(e -> e.getSujet().getId().equals(sujetId))
                .map(e -> e.getCommission().getId())
                .forEach(commissionsDuProfesseur::add);

        Set<Long> commissionsAssociees = new HashSet<>();
        evaluationsDuSujet.stream().map(e -> e.getCommission().getId())
                .forEach(commissionsAssociees::add);
        selectionsDuSujet.stream().map(s -> s.getCommission().getId())
                .forEach(commissionsAssociees::add);
        workflowsDuSujet.stream().map(w -> w.getCommission().getId())
                .forEach(commissionsAssociees::add);

        Commission commissionDemandee = null;
        Set<Long> commissionsAutorisees = new HashSet<>();
        if (commissionId != null) {
            commissionDemandee = commissionRepository.findById(commissionId)
                    .orElseThrow(() -> ResourceNotFoundException.of("Commission", commissionId));
            boolean membreCommission = commissionDemandee.getProfesseurs().stream()
                    .anyMatch(membre -> membre.getId().equals(professeur.getId()));
            boolean commissionAssociee = commissionsAssociees.contains(commissionId)
                    || examinerRepository.findByCommissionId(commissionId).stream()
                    .anyMatch(e -> e.getSujet().getId().equals(sujetId));
            if (!responsableDuSujet && !membreCommission) {
                throw new BusinessException(HttpStatus.FORBIDDEN,
                        "Cette commission ne vous est pas attribuee");
            }
            if (!commissionAssociee) {
                throw ResourceNotFoundException.of("Sujet de commission", sujetId);
            }
            commissionsAutorisees.add(commissionId);
        } else if (responsableDuSujet) {
            commissionsAutorisees.addAll(commissionsAssociees);
        } else {
            commissionsAutorisees.addAll(commissionsAssociees);
            commissionsAutorisees.retainAll(commissionsDuProfesseur);
            if (commissionsAutorisees.isEmpty()) {
                throw ResourceNotFoundException.of("Sujet", sujetId);
            }
        }

        List<Examiner> evaluationsAutorisees = evaluationsDuSujet.stream()
                .filter(e -> commissionsAutorisees.contains(e.getCommission().getId()))
                .toList();
        List<CommissionSelection> selectionsAutorisees = selectionsDuSujet.stream()
                .filter(s -> commissionsAutorisees.contains(s.getCommission().getId()))
                .toList();
        List<CommissionPvPdf.Ligne> lignes = new ArrayList<>();
        for (Postuler candidature : candidatures) {
            Long candidatId = candidature.getCandidat().getId();
            List<Examiner> evaluationsCandidat = evaluationsAutorisees.stream()
                    .filter(e -> e.getCandidat().getId().equals(candidatId))
                    .toList();
            List<CommissionSelection> selectionsCandidat = selectionsAutorisees.stream()
                    .filter(s -> s.getCandidat().getId().equals(candidatId))
                    .toList();
            Set<Long> commissionsCandidat = new LinkedHashSet<>();
            evaluationsCandidat.stream().map(e -> e.getCommission().getId())
                    .forEach(commissionsCandidat::add);
            selectionsCandidat.stream().map(s -> s.getCommission().getId())
                    .forEach(commissionsCandidat::add);
            if (commissionsCandidat.isEmpty()) {
                lignes.add(lignePv(null, null, sujet, professeur, candidature.getCandidat()));
                continue;
            }
            for (Long commissionCandidat : commissionsCandidat) {
                Examiner evaluation = evaluationsCandidat.stream()
                        .filter(e -> e.getCommission().getId().equals(commissionCandidat))
                        .findFirst().orElse(null);
                CommissionSelection selection = selectionsCandidat.stream()
                        .filter(s -> s.getCommission().getId().equals(commissionCandidat))
                        .findFirst().orElse(null);
                lignes.add(lignePv(evaluation, selection, sujet, professeur,
                        candidature.getCandidat()));
            }
        }

        String laboratoire = sujet.getProfesseur() == null
                || sujet.getProfesseur().getLabo() == null
                ? "-" : valeur(sujet.getProfesseur().getLabo().getNomLaboratoire());
        String commission = commissionDemandee == null ? ""
                : " | Commission " + commissionId + " : "
                + valeur(commissionDemandee.getDateCommission()) + " "
                + valeur(commissionDemandee.getHeure()) + " / "
                + valeur(commissionDemandee.getLieu());
        byte[] pdf = CommissionPvPdf.generer(
                "Proces-verbal - " + sujet.getTitre(),
                "Sujet: " + sujet.getTitre() + " | Professeur: "
                        + nom(sujet.getProfesseur() == null ? professeur : sujet.getProfesseur())
                        + " | Laboratoire: " + laboratoire + commission,
                lignes);
        String nomFichier = commissionId == null
                ? "pv-sujet-" + sujetId + ".pdf"
                : "pv-commission-" + commissionId + "-sujet-" + sujetId + ".pdf";
        return PdfReport.telecharger(pdf, nomFichier);
    }

    private CommissionPvPdf.Ligne lignePv(Examiner evaluation, CommissionSelection selection,
                                          Sujet sujet, Professeur professeur, Candidat candidat) {
        Commission commission = evaluation != null ? evaluation.getCommission()
                : selection != null ? selection.getCommission() : null;
        String membres = commission == null ? "-" : commission.getProfesseurs().stream()
                .map(membre -> nom(membre) + ": __________")
                .sorted()
                .reduce((a, b) -> a + "\n" + b)
                .orElse("-");
        String notes = evaluation == null ? "-" : "Dossier=" + valeur(evaluation.getNoteDossier())
                + " / Ecrit=" + valeur(evaluation.getNoteEcrite())
                + " / Oral=" + valeur(evaluation.getNoteEntretien());
        String langues = evaluation == null ? "-" : valeur(evaluation.getLangueDossier())
                + " / " + valeur(evaluation.getLangueEntretien());
        Professeur responsableDuSujet = sujet.getProfesseur() == null
                ? professeur : sujet.getProfesseur();
        String selectionEntretien = selection == null ? "Non renseigné"
                : Boolean.TRUE.equals(selection.getSelected()) ? "Oui" : "Non";
        return new CommissionPvPdf.Ligne(
                nom(candidat),
                valeur(candidat.getCne()),
                valeur(sujet.getTitre()),
                nom(responsableDuSujet),
                commission == null ? "-" : valeur(commission.getDateCommission()) + " "
                        + valeur(commission.getHeure()) + " / " + valeur(commission.getLieu()),
                selectionEntretien,
                membres,
                notes,
                langues,
                evaluation == null ? "-" : valeur(evaluation.getDecision())
        );
    }

    private String nom(Professeur professeur) {
        return professeur == null || professeur.getUser() == null ? "—"
                : professeur.getUser().getLastName() + " " + professeur.getUser().getFirstName();
    }

    private String nom(Candidat candidat) {
        return candidat == null || candidat.getUser() == null ? "—"
                : candidat.getUser().getLastName() + " " + candidat.getUser().getFirstName();
    }

    private String valeur(Object value) {
        return value == null ? "-" : value.toString();
    }

    private <T> Page<T> pageList(List<T> source, Integer limit, Integer offset) {
        var pageable = OffsetPageRequest.of(limit, offset);
        int start = (int) pageable.getOffset();
        int end = Math.min(start + pageable.getPageSize(), source.size());
        if (start >= source.size()) return new PageImpl<>(List.of(), pageable, source.size());
        return new PageImpl<>(source.subList(start, end), pageable, source.size());
    }
}
