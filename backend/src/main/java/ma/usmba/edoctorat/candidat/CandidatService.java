package ma.usmba.edoctorat.candidat;

import ma.usmba.edoctorat.candidat.dto.CandidatInfoDto;
import ma.usmba.edoctorat.candidat.dto.DiplomeDto;
import ma.usmba.edoctorat.candidat.dto.NotificationDto;
import ma.usmba.edoctorat.candidat.dto.PostulerDto;
import ma.usmba.edoctorat.candidat.dto.PostulerRequest;
import ma.usmba.edoctorat.candidat.dto.SujetDto;
import ma.usmba.edoctorat.common.BusinessException;
import ma.usmba.edoctorat.common.OffsetPageRequest;
import ma.usmba.edoctorat.common.PageResponse;
import ma.usmba.edoctorat.common.ResourceNotFoundException;
import ma.usmba.edoctorat.entity.Candidat;
import ma.usmba.edoctorat.entity.Postuler;
import ma.usmba.edoctorat.entity.Sujet;
import ma.usmba.edoctorat.repository.CalendrierRepository;
import ma.usmba.edoctorat.repository.DiplomeRepository;
import ma.usmba.edoctorat.repository.NotificationRepository;
import ma.usmba.edoctorat.repository.PostulerRepository;
import ma.usmba.edoctorat.repository.SujetRepository;
import ma.usmba.edoctorat.security.CurrentUserService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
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
    private final CalendrierRepository calendrierRepository;

    @Value("${app.max-sujet-postuler:3}")
    private int maxSujetPostuler;

    public CandidatService(CurrentUserService utilisateurCourant,
                           SujetRepository sujetRepository,
                           DiplomeRepository diplomeRepository,
                           PostulerRepository postulerRepository,
                           NotificationRepository notificationRepository,
                           CalendrierRepository calendrierRepository) {
        this.utilisateurCourant = utilisateurCourant;
        this.sujetRepository = sujetRepository;
        this.diplomeRepository = diplomeRepository;
        this.postulerRepository = postulerRepository;
        this.notificationRepository = notificationRepository;
        this.calendrierRepository = calendrierRepository;
    }

    private Long monId() {
        return utilisateurCourant.getCurrentCandidat().getId();
    }

    // ------------------------------------------------------------------ lecture

    /** GET /api/candidat-info/ */
    public CandidatInfoDto mesInfos() {
        return CandidatInfoDto.from(utilisateurCourant.getCurrentCandidat());
    }

    /** GET /api/get-published-subjects/ */
    public PageResponse<SujetDto> sujetsPublies(Integer limit, Integer offset, Long formationDoctorale) {
        var pagination = OffsetPageRequest.of(limit, offset, Sort.by("titre"));

        Page<Sujet> page = (formationDoctorale == null)
                ? sujetRepository.findByPublierTrue(pagination)
                : sujetRepository.findByPublierTrueAndFormationDoctoraleId(formationDoctorale, pagination);

        return PageResponse.of(page, SujetDto::from);
    }

    /** GET /api/candidat-parcours/ */
    public List<DiplomeDto> monParcours() {
        return diplomeRepository.findByCandidatId(monId()).stream().map(DiplomeDto::from).toList();
    }

    /** GET /api/candidat-postules/ */
    public List<PostulerDto> mesCandidatures() {
        return postulerRepository.findByCandidatId(monId()).stream().map(PostulerDto::from).toList();
    }

    /** GET /api/get-candidat-notifications/ */
    public List<NotificationDto> mesNotifications() {
        return notificationRepository.findByCandidatId(monId()).stream().map(NotificationDto::from).toList();
    }

    // ------------------------------------------------------------- candidatures

    /**
     * Le calendrier doit etre ouvert pour les candidats.
     * Regle du prof : "une fois le delai ecoule, tu ne peux plus modifier le choix".
     */
    private void verifierPeriodeCandidature() {
        LocalDate aujourdHui = LocalDate.now();

        boolean ouverte = calendrierRepository.findAll().stream()
                .filter(c -> "candidat".equalsIgnoreCase(c.getPour()))
                .filter(c -> c.getAction() != null
                        && c.getAction().toLowerCase().contains("candidature"))
                .anyMatch(c -> !aujourdHui.isBefore(c.getDateDebut())
                        && !aujourdHui.isAfter(c.getDateFin()));

        if (!ouverte) {
            throw new BusinessException("La periode de candidature est fermee.");
        }
    }

    /** POST /api/candidat-postules/ */
    @Transactional
    public PostulerDto postuler(PostulerRequest requete) {
        verifierPeriodeCandidature();

        Candidat moi = utilisateurCourant.getCurrentCandidat();

        Sujet sujet = sujetRepository.findById(requete.sujetId())
                .orElseThrow(() -> new ResourceNotFoundException("Sujet introuvable : " + requete.sujetId()));

        if (!Boolean.TRUE.equals(sujet.getPublier())) {
            throw new BusinessException("Ce sujet n est pas publie.");
        }

        if (postulerRepository.existsByCandidatIdAndSujetId(moi.getId(), sujet.getId())) {
            throw new BusinessException(HttpStatus.CONFLICT, "Vous avez deja postule a ce sujet.");
        }

        if (postulerRepository.countByCandidatId(moi.getId()) >= maxSujetPostuler) {
            throw new BusinessException(
                    "Vous ne pouvez pas postuler a plus de " + maxSujetPostuler + " sujets.");
        }

        Postuler candidature = new Postuler();
        candidature.setCandidat(moi);
        candidature.setSujet(sujet);

        return PostulerDto.from(postulerRepository.save(candidature));
    }

    /** DELETE /api/candidat-postules/{id}/ */
    @Transactional
    public void retirerCandidature(Long id) {
        verifierPeriodeCandidature();

        Postuler candidature = postulerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Candidature introuvable : " + id));

        // Controle de propriete : on ne retire que SES candidatures.
        if (!candidature.getCandidat().getId().equals(monId())) {
            throw new BusinessException(HttpStatus.FORBIDDEN, "Cette candidature n est pas la votre.");
        }

        postulerRepository.delete(candidature);
    }
}