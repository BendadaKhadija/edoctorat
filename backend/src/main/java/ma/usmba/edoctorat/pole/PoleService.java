package ma.usmba.edoctorat.pole;

import ma.usmba.edoctorat.common.BusinessException;
import ma.usmba.edoctorat.common.Decision;
import ma.usmba.edoctorat.common.NotificationType;
import ma.usmba.edoctorat.common.OffsetPageRequest;
import ma.usmba.edoctorat.common.PageResponse;
import ma.usmba.edoctorat.common.ResourceNotFoundException;
import ma.usmba.edoctorat.entity.Calendrier;
import ma.usmba.edoctorat.entity.DecisionConseil;
import ma.usmba.edoctorat.entity.Examiner;
import ma.usmba.edoctorat.entity.Notification;
import ma.usmba.edoctorat.entity.Sujet;
import ma.usmba.edoctorat.pole.dto.CalendrierUpdateDto;
import ma.usmba.edoctorat.pole.dto.CandidatureDto;
import ma.usmba.edoctorat.pole.dto.CommissionPoleDto;
import ma.usmba.edoctorat.pole.dto.DecisionConseilDto;
import ma.usmba.edoctorat.pole.dto.DecisionConseilRequest;
import ma.usmba.edoctorat.pole.dto.InscriptionPoleDto;
import ma.usmba.edoctorat.pole.dto.PublicationDto;
import ma.usmba.edoctorat.pole.dto.ResultatCandidatDto;
import ma.usmba.edoctorat.pole.dto.SujetPoleDto;
import ma.usmba.edoctorat.publics.dto.CalendrierDto;
import ma.usmba.edoctorat.repository.CalendrierRepository;
import ma.usmba.edoctorat.repository.CommissionRepository;
import ma.usmba.edoctorat.repository.DecisionConseilRepository;
import ma.usmba.edoctorat.repository.ExaminerRepository;
import ma.usmba.edoctorat.repository.InscriptionRepository;
import ma.usmba.edoctorat.repository.NotificationRepository;
import ma.usmba.edoctorat.repository.PostulerRepository;
import ma.usmba.edoctorat.repository.SujetRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class PoleService {

    private final SujetRepository sujetRepository;
    private final CommissionRepository commissionRepository;
    private final PostulerRepository postulerRepository;
    private final InscriptionRepository inscriptionRepository;
    private final CalendrierRepository calendrierRepository;
    private final ExaminerRepository examinerRepository;
    private final NotificationRepository notificationRepository;
    private final CandidatureMapper candidatureMapper;
    private final DecisionConseilRepository decisionConseilRepository;

    public PoleService(SujetRepository sujetRepository, CommissionRepository commissionRepository,
                       PostulerRepository postulerRepository, InscriptionRepository inscriptionRepository,
                       CalendrierRepository calendrierRepository, ExaminerRepository examinerRepository,
                       NotificationRepository notificationRepository, CandidatureMapper candidatureMapper,
                       DecisionConseilRepository decisionConseilRepository) {
        this.sujetRepository = sujetRepository;
        this.commissionRepository = commissionRepository;
        this.postulerRepository = postulerRepository;
        this.inscriptionRepository = inscriptionRepository;
        this.calendrierRepository = calendrierRepository;
        this.examinerRepository = examinerRepository;
        this.notificationRepository = notificationRepository;
        this.candidatureMapper = candidatureMapper;
        this.decisionConseilRepository = decisionConseilRepository;
    }

    // ---------- Listes paginées ----------

    public PageResponse<SujetPoleDto> sujets(Integer limit, Integer offset) {
        return PageResponse.of(sujetRepository.findAll(OffsetPageRequest.of(limit, offset)), SujetPoleDto::from);
    }

    public PageResponse<CommissionPoleDto> commissions(Integer limit, Integer offset) {
        return PageResponse.of(commissionRepository.findAll(OffsetPageRequest.of(limit, offset)),
                CommissionPoleDto::from);
    }

    /** Toutes les candidatures, avec le résultat de l'évaluation quand il existe. */
    public PageResponse<CandidatureDto> candidats(Integer limit, Integer offset) {
        return PageResponse.of(postulerRepository.findAll(OffsetPageRequest.of(limit, offset)), candidatureMapper::toDto);
    }

    public PageResponse<InscriptionPoleDto> inscriptions(Integer limit, Integer offset) {
        return PageResponse.of(inscriptionRepository.findAll(OffsetPageRequest.of(limit, offset)),
                InscriptionPoleDto::from);
    }

    public PageResponse<ResultatCandidatDto> resultats(Integer limit, Integer offset) {
        return PageResponse.of(examinerRepository.findAll(OffsetPageRequest.of(limit, offset)),
                ResultatCandidatDto::from);
    }

    // ---------- Calendrier ----------

    @Transactional
    public CalendrierDto updateCalendrier(Integer id, CalendrierUpdateDto dto) {
        if (dto.dateFin().isBefore(dto.dateDebut())) {
            throw new BusinessException("La date de fin doit être après la date de début");
        }
        Calendrier calendrier = calendrierRepository.findById(id)
                .orElseThrow(() -> ResourceNotFoundException.of("Période du calendrier", id));
        calendrier.setDateDebut(dto.dateDebut());
        calendrier.setDateFin(dto.dateFin());
        return CalendrierDto.from(calendrier);
    }

    // ---------- Décisions du conseil ----------

    public PageResponse<DecisionConseilDto> decisionsConseil(Integer limit, Integer offset) {
        return PageResponse.of(decisionConseilRepository.findAllByOrderByDateConseilDescIdDesc(
                OffsetPageRequest.of(limit, offset)), DecisionConseilDto::from);
    }

    @Transactional
    public DecisionConseilDto ajouterDecisionConseil(DecisionConseilRequest request) {
        String reference = request.reference().trim();
        if (decisionConseilRepository.existsByReferenceIgnoreCase(reference)) {
            throw new BusinessException(HttpStatus.CONFLICT, "Une décision porte déjà la référence « " + reference + " »");
        }
        DecisionConseil d = new DecisionConseil();
        d.setDateConseil(request.dateConseil());
        d.setReference(reference);
        d.setListe(request.liste());
        d.setObservation(request.observation() == null || request.observation().isBlank()
                ? null : request.observation().trim());
        d.setDateSaisie(LocalDateTime.now());
        return DecisionConseilDto.from(decisionConseilRepository.save(d));
    }

    @Transactional
    public void supprimerDecisionConseil(Long id) {
        DecisionConseil d = decisionConseilRepository.findById(id)
                .orElseThrow(() -> ResourceNotFoundException.of("Décision du conseil", id));
        decisionConseilRepository.delete(d);
    }

    // ---------- Publications ----------

    /** Publie les sujets donnés, ou tous les sujets non publiés si la liste est vide. */
    @Transactional
    public PublicationDto publierSujets(List<Long> ids) {
        List<Sujet> sujets = (ids == null || ids.isEmpty())
                ? sujetRepository.findByPublierFalse()
                : sujetRepository.findByIdInAndPublierFalse(ids);
        sujets.forEach(s -> s.setPublier(true));
        return new PublicationDto(sujets.size(), sujets.size() + " sujet(s) publié(s)");
    }

    @Transactional
    public PublicationDto publierListePrincipale() {
        return publierListe(Decision.LISTE_PRINCIPALE, "liste principale");
    }

    @Transactional
    public PublicationDto publierListeAttente() {
        return publierListe(Decision.LISTE_ATTENTE, "liste d'attente");
    }

    /**
     * Publie les résultats validés par le directeur de labo pour une décision donnée,
     * si une décision du conseil autorise cette liste :
     * examiner.publier = true + une notification RESULTAT par candidat.
     * Les résultats déjà publiés ne sont pas republiés.
     */
    private PublicationDto publierListe(String decision, String nomListe) {
        DecisionConseil conseil = decisionConseilRepository.findFirstByListeOrderByDateConseilDescIdDesc(decision)
                .orElseThrow(() -> new BusinessException(HttpStatus.CONFLICT,
                        "Aucune décision du conseil n'autorise la publication de la " + nomListe
                                + " : enregistrez-la d'abord dans « Décisions du conseil »"));
        List<Examiner> resultats = examinerRepository.findByDecisionAndValiderTrueAndPublierFalse(decision);
        for (Examiner e : resultats) {
            e.setPublier(true);
            Notification n = new Notification();
            n.setType(NotificationType.RESULTAT);
            n.setCandidat(e.getCandidat());
            n.setSujet(e.getSujet());
            n.setCommission(e.getCommission());
            notificationRepository.save(n);
        }
        return new PublicationDto(resultats.size(), resultats.size() + " résultat(s) publié(s) en " + nomListe
                + " (décision du conseil " + conseil.getReference() + " du " + conseil.getDateConseil() + ")");
    }
}
