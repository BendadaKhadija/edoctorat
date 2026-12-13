package ma.usmba.edoctorat.candidat;

import ma.usmba.edoctorat.candidat.dto.CandidatInfoDto;
import ma.usmba.edoctorat.candidat.dto.DiplomeDto;
import ma.usmba.edoctorat.candidat.dto.NotificationDto;
import ma.usmba.edoctorat.candidat.dto.PostulerDto;
import ma.usmba.edoctorat.candidat.dto.SujetDto;
import ma.usmba.edoctorat.common.OffsetPageRequest;
import ma.usmba.edoctorat.common.PageResponse;
import ma.usmba.edoctorat.repository.DiplomeRepository;
import ma.usmba.edoctorat.repository.NotificationRepository;
import ma.usmba.edoctorat.repository.PostulerRepository;
import ma.usmba.edoctorat.repository.SujetRepository;
import ma.usmba.edoctorat.security.CurrentUserService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** Espace candidat : informations, parcours, sujets, candidatures, notifications. */
@Service
@Transactional(readOnly = true)
public class CandidatService {

    private final CurrentUserService utilisateurCourant;
    private final SujetRepository sujetRepository;
    private final DiplomeRepository diplomeRepository;
    private final PostulerRepository postulerRepository;
    private final NotificationRepository notificationRepository;

    public CandidatService(CurrentUserService utilisateurCourant,
                           SujetRepository sujetRepository,
                           DiplomeRepository diplomeRepository,
                           PostulerRepository postulerRepository,
                           NotificationRepository notificationRepository) {
        this.utilisateurCourant = utilisateurCourant;
        this.sujetRepository = sujetRepository;
        this.diplomeRepository = diplomeRepository;
        this.postulerRepository = postulerRepository;
        this.notificationRepository = notificationRepository;
    }

    /** Raccourci : l identifiant du candidat connecte. */
    private Long monId() {
        return utilisateurCourant.getCurrentCandidat().getId();
    }

    /** GET /api/candidat-info/ */
    public CandidatInfoDto mesInfos() {
        return CandidatInfoDto.from(utilisateurCourant.getCurrentCandidat());
    }

    /** GET /api/get-published-subjects/ : sujets publies, pagines, filtrables. */
    public PageResponse<SujetDto> sujetsPublies(Integer limit, Integer offset, Long formationDoctorale) {
        var pagination = OffsetPageRequest.of(limit, offset, Sort.by("titre"));

        Page<ma.usmba.edoctorat.entity.Sujet> page = (formationDoctorale == null)
                ? sujetRepository.findByPublierTrue(pagination)
                : sujetRepository.findByPublierTrueAndFormationDoctoraleId(formationDoctorale, pagination);

        return PageResponse.of(page, SujetDto::from);
    }

    /** GET /api/candidat-parcours/ : mes diplomes. */
    public List<DiplomeDto> monParcours() {
        return diplomeRepository.findByCandidatId(monId()).stream().map(DiplomeDto::from).toList();
    }

    /** GET /api/candidat-postules/ : mes candidatures. */
    public List<PostulerDto> mesCandidatures() {
        return postulerRepository.findByCandidatId(monId()).stream().map(PostulerDto::from).toList();
    }

    /** GET /api/get-candidat-notifications/ : mes notifications. */
    public List<NotificationDto> mesNotifications() {
        return notificationRepository.findByCandidatId(monId()).stream().map(NotificationDto::from).toList();
    }
}