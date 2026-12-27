package ma.usmba.edoctorat.scolarite;

import ma.usmba.edoctorat.candidat.dto.CandidatInfoDto;
import ma.usmba.edoctorat.candidat.dto.DiplomeDto;
import ma.usmba.edoctorat.common.BusinessException;
import ma.usmba.edoctorat.common.OffsetPageRequest;
import ma.usmba.edoctorat.common.PageResponse;
import ma.usmba.edoctorat.common.PeriodeService;
import ma.usmba.edoctorat.common.ResourceNotFoundException;
import ma.usmba.edoctorat.entity.AuthUser;
import ma.usmba.edoctorat.entity.Candidat;
import ma.usmba.edoctorat.entity.FormationDoctorale;
import ma.usmba.edoctorat.entity.Inscription;
import ma.usmba.edoctorat.repository.DiplomeRepository;
import ma.usmba.edoctorat.repository.InscriptionRepository;
import ma.usmba.edoctorat.scolarite.dto.ControleDossierRequest;
import ma.usmba.edoctorat.scolarite.dto.DossierDetailDto;
import ma.usmba.edoctorat.scolarite.dto.DossierDto;
import ma.usmba.edoctorat.scolarite.dto.StatistiquesDto;
import ma.usmba.edoctorat.scolarite.dto.StatistiquesDto.Etat;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

/** Contrôle des dossiers d'inscription déposés à la scolarité. */
@Service
@Transactional(readOnly = true)
public class ScolariteService {

    private static final String PERIODE = "inscription";
    private static final String MANQUE = "Manque : ";   // début de la remarque d'un dossier incomplet

    private final InscriptionRepository inscriptionRepository;
    private final DiplomeRepository diplomeRepository;
    private final PeriodeService periodeService;

    public ScolariteService(InscriptionRepository inscriptionRepository, DiplomeRepository diplomeRepository,
                            PeriodeService periodeService) {
        this.inscriptionRepository = inscriptionRepository;
        this.diplomeRepository = diplomeRepository;
        this.periodeService = periodeService;
    }

    public PageResponse<DossierDto> dossiers(String recherche, Boolean valider, Long formation, Long ced,
                                             Integer limit, Integer offset) {
        return PageResponse.of(inscriptionRepository.rechercher(recherche.trim(), valider, formation, ced,
                OffsetPageRequest.of(limit, offset)), DossierDto::from);
    }

    /** Tableau de bord : un point par dossier, rangé dans sa formation. */
    public StatistiquesDto statistiques() {
        List<Inscription> tous = inscriptionRepository.rechercher("", null, null, null, Pageable.unpaged()).getContent();
        Map<Etat, Long> compteurs = tous.stream()
                .collect(Collectors.groupingBy(ScolariteService::etat, Collectors.counting()));

        // Regrouper par id : deux formations peuvent porter le même titre dans deux CED.
        Map<Long, List<Inscription>> parFormation = tous.stream()
                .collect(Collectors.groupingBy(i -> i.getSujet().getFormationDoctorale().getId()));
        List<StatistiquesDto.FormationDto> formations = parFormation.values().stream()
                .map(ScolariteService::formation)
                .sorted(Comparator.comparing(StatistiquesDto.FormationDto::titre))
                .toList();

        StatistiquesDto.PeriodeDto periode = periodeService.aAfficher(PERIODE)
                .map(c -> new StatistiquesDto.PeriodeDto(c.getDateDebut(), c.getDateFin(), periodeService.estOuverte(PERIODE)))
                .orElse(null);
        return new StatistiquesDto(tous.size(), compteurs.getOrDefault(Etat.VALIDE, 0L),
                compteurs.getOrDefault(Etat.INCOMPLET, 0L), compteurs.getOrDefault(Etat.A_CONTROLER, 0L),
                periode, formations);
    }

    public byte[] registreCsv(String recherche, Long formation, Long ced) {
        return RegistreExport.csv(inscrits(recherche, formation, ced));
    }

    public byte[] registrePdf(String recherche, Long formation, Long ced) {
        return RegistreExport.pdf(inscrits(recherche, formation, ced), "Université Sidi Mohamed Ben Abdellah de Fès");
    }

    public DossierDetailDto dossier(Long id) {
        Inscription inscription = trouver(id);
        Candidat candidat = inscription.getCandidat();
        List<DiplomeDto> diplomes = diplomeRepository.findByCandidatId(candidat.getId()).stream()
                .map(DiplomeDto::from)
                .toList();
        List<DossierDetailDto.PieceDto> pieces = Arrays.stream(PieceDossier.values())
                .map(p -> new DossierDetailDto.PieceDto(p.name(), p.getLibelle(), enLigne(p, candidat, diplomes)))
                .toList();
        return new DossierDetailDto(DossierDto.from(inscription), CandidatInfoDto.from(candidat), diplomes, pieces,
                periodeService.estOuverte(PERIODE));
    }

    /**
     * Enregistre le contrôle fait au guichet.
     * - Valider exige toutes les pièces.
     * - Sinon le dossier reste en attente et la remarque liste les pièces manquantes.
     */
    @Transactional
    public DossierDto controler(Long id, ControleDossierRequest request) {
        periodeService.verifier(PERIODE);
        Inscription inscription = trouver(id);
        Set<PieceDossier> recues = request.piecesRecues() == null ? Set.of() : request.piecesRecues();
        String manquantes = Arrays.stream(PieceDossier.values())
                .filter(p -> !recues.contains(p))
                .map(PieceDossier::getLibelle)
                .collect(Collectors.joining(", "));
        String note = request.remarque() == null ? "" : request.remarque().trim();

        if (request.valider()) {
            if (!manquantes.isEmpty()) {
                throw new BusinessException("Dossier incomplet, il manque : " + manquantes);
            }
            inscription.setDateDiposeDossier(LocalDate.now());   // date réelle du dépôt des originaux
            inscription.setRemarque(note.isEmpty() ? null : note);
        } else {
            String debut = manquantes.isEmpty() ? "" : MANQUE + manquantes;
            String remarque = debut + (debut.isEmpty() || note.isEmpty() ? "" : ". ") + note;
            inscription.setRemarque(remarque.isEmpty() ? null : remarque);
        }
        inscription.setValider(request.valider());
        return DossierDto.from(inscription);
    }

    /** Le reçu n'existe que pour un dossier complet et validé. */
    public byte[] recu(Long id) {
        Inscription inscription = trouver(id);
        if (!Boolean.TRUE.equals(inscription.getValider())) {
            throw new BusinessException(HttpStatus.CONFLICT, "Validez le dossier avant d'imprimer le reçu");
        }
        return RecuDepotPdf.generer(DossierDto.from(inscription), inscription.getCandidat().getCin());
    }

    private List<Inscription> inscrits(String recherche, Long formation, Long ced) {
        return inscriptionRepository.rechercher(recherche.trim(), true, formation, ced, Pageable.unpaged()).getContent();
    }

    private static StatistiquesDto.FormationDto formation(List<Inscription> inscriptions) {
        FormationDoctorale f = inscriptions.getFirst().getSujet().getFormationDoctorale();
        List<StatistiquesDto.EtatDossierDto> dossiers = inscriptions.stream()
                .map(i -> {
                    AuthUser user = i.getCandidat().getUser();
                    return new StatistiquesDto.EtatDossierDto(i.getId(), i.getCandidat().getCne(),
                            user.getFirstName() + " " + user.getLastName(), etat(i));
                })
                .sorted(Comparator.comparing(StatistiquesDto.EtatDossierDto::etat))   // validés d'abord
                .toList();
        return new StatistiquesDto.FormationDto(f.getId(), f.getTitre(), f.getCed().getId(), f.getCed().getTitre(), dossiers);
    }

    private static Etat etat(Inscription i) {
        if (Boolean.TRUE.equals(i.getValider())) {
            return Etat.VALIDE;
        }
        return i.getRemarque() != null && i.getRemarque().startsWith(MANQUE) ? Etat.INCOMPLET : Etat.A_CONTROLER;
    }

    private Inscription trouver(Long id) {
        return inscriptionRepository.findById(id)
                .orElseThrow(() -> ResourceNotFoundException.of("Dossier d'inscription", id));
    }

    private static boolean enLigne(PieceDossier piece, Candidat candidat, List<DiplomeDto> diplomes) {
        return switch (piece) {
            case CIN -> false;   // le candidat ne met pas sa CIN en ligne
            case PHOTO -> rempli(candidat.getPathPhoto());
            case CV -> rempli(candidat.getPathCv());
            case DIPLOMES -> annexe(diplomes, "dipl");
            case RELEVES -> annexe(diplomes, "relev");
        };
    }

    private static boolean annexe(List<DiplomeDto> diplomes, String mot) {
        return diplomes.stream().flatMap(d -> d.annexes().stream())
                .anyMatch(a -> a.typeAnnexe().toLowerCase().contains(mot));
    }

    private static boolean rempli(String chemin) {
        return chemin != null && !chemin.isBlank();
    }
}
