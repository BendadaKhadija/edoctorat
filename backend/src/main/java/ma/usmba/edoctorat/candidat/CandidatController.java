package ma.usmba.edoctorat.candidat;

import jakarta.validation.Valid;
import ma.usmba.edoctorat.candidat.dto.CandidatInfoDto;
import ma.usmba.edoctorat.candidat.dto.DiplomeDto;
import ma.usmba.edoctorat.candidat.dto.DiplomeRequest;
import ma.usmba.edoctorat.candidat.dto.InscriptionDto;
import ma.usmba.edoctorat.candidat.dto.NotificationDto;
import ma.usmba.edoctorat.candidat.dto.PostulerDto;
import ma.usmba.edoctorat.candidat.dto.PostulerRequest;
import ma.usmba.edoctorat.candidat.dto.SujetDto;
import ma.usmba.edoctorat.common.PageResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import ma.usmba.edoctorat.candidat.dto.CandidatInfoRequest;
import ma.usmba.edoctorat.candidat.dto.CandidatProfileDto;

import java.util.List;

/** Espace candidat. */
@RestController
@RequestMapping("/api")
@PreAuthorize("hasRole('CANDIDAT')")
public class CandidatController {

    private final CandidatService candidatService;

    public CandidatController(CandidatService candidatService) {
        this.candidatService = candidatService;
    }

    @GetMapping("/candidat-info/")
    public CandidatInfoDto mesInfos() {
        return candidatService.mesInfos();
    }

    @GetMapping("/get-published-subjects/")
    public PageResponse<SujetDto> sujetsPublies(@RequestParam(required = false) Integer limit,
                                                @RequestParam(required = false) Integer offset,
                                                @RequestParam(required = false) Long formationDoctorale,
                                                @RequestParam(required = false) String recherche) {
        return candidatService.sujetsPublies(limit, offset, formationDoctorale, recherche);
    }

    // --------------------------------------------------------------- parcours

    @GetMapping("/candidat-parcours/")
    public List<DiplomeDto> monParcours() {
        return candidatService.monParcours();
    }

    @PostMapping(path = "/candidat-parcours/", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public DiplomeDto ajouterDiplome(@Valid @ModelAttribute DiplomeRequest requete,
                                     @RequestParam(required = false) MultipartFile diplomeFile,
                                     @RequestParam(required = false) MultipartFile releveFile) {
        return candidatService.ajouterDiplome(requete, diplomeFile, releveFile);
    }

    @PutMapping(path = "/candidat-parcours/{id}/", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public DiplomeDto modifierDiplome(@PathVariable Long id,
                                      @Valid @ModelAttribute DiplomeRequest requete,
                                      @RequestParam(required = false) MultipartFile diplomeFile,
                                      @RequestParam(required = false) MultipartFile releveFile) {
        return candidatService.modifierDiplome(id, requete, diplomeFile, releveFile);
    }

    @DeleteMapping("/candidat-parcours/{id}/")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimerDiplome(@PathVariable Long id) {
        candidatService.supprimerDiplome(id);
    }

    // ----------------------------------------------------------- candidatures

    @GetMapping("/candidat-postules/")
    public List<PostulerDto> mesCandidatures() {
        return candidatService.mesCandidatures();
    }

    @PostMapping("/candidat-postules/")
    public PostulerDto postuler(@Valid @RequestBody PostulerRequest requete) {
        return candidatService.postuler(requete);
    }

    @DeleteMapping("/candidat-postules/{id}/")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void retirerCandidature(@PathVariable Long id) {
        candidatService.retirerCandidature(id);
    }

    @GetMapping("/get-candidat-notifications/")
    public List<NotificationDto> mesNotifications() {
        return candidatService.mesNotifications();
    }
    @PostMapping("/add-inscription/{sujetId}/")
    public InscriptionDto sInscrire(@PathVariable Long sujetId) {
        return candidatService.sInscrire(sujetId);
    }
    @PutMapping(path = "/candidat-info/", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public CandidatInfoDto modifierMesInfos(@Valid @ModelAttribute CandidatInfoRequest requete,
                                            @RequestParam(required = false) MultipartFile pathPhoto,
                                            @RequestParam(required = false) MultipartFile pathCv) {
        return candidatService.modifierMesInfos(requete, pathPhoto, pathCv);
    }

    /** Dossier complet d'un candidat : lu par les professeurs et les commissions, pas par les candidats. */
    @GetMapping("/get-candidat-profile/{id}")
    @PreAuthorize("hasRole('PROFESSEUR')")
    public CandidatProfileDto profilCandidat(@PathVariable Long id) {
        return candidatService.profilCandidat(id);
    }
}