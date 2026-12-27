package ma.usmba.edoctorat.pole;

import jakarta.validation.Valid;
import ma.usmba.edoctorat.common.PageResponse;
import ma.usmba.edoctorat.pole.dto.CalendrierUpdateDto;
import ma.usmba.edoctorat.pole.dto.CandidatureDto;
import ma.usmba.edoctorat.pole.dto.CommissionPoleDto;
import ma.usmba.edoctorat.pole.dto.DecisionConseilDto;
import ma.usmba.edoctorat.pole.dto.DecisionConseilRequest;
import ma.usmba.edoctorat.pole.dto.InscriptionPoleDto;
import ma.usmba.edoctorat.pole.dto.PublicationDto;
import ma.usmba.edoctorat.pole.dto.PublierSujetsDto;
import ma.usmba.edoctorat.pole.dto.ResultatCandidatDto;
import ma.usmba.edoctorat.pole.dto.SujetPoleDto;
import ma.usmba.edoctorat.publics.dto.CalendrierDto;
import ma.usmba.edoctorat.common.PdfReport;
import ma.usmba.edoctorat.rapport.RapportInscriptionService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Espace du directeur de pôle. */
@RestController
@RequestMapping("/api")
@PreAuthorize("hasRole('DIRECTEUR_POLE')")
public class PoleController {

    private final PoleService poleService;
    private final RapportInscriptionService rapportService;

    public PoleController(PoleService poleService, RapportInscriptionService rapportService) {
        this.poleService = poleService;
        this.rapportService = rapportService;
    }

    @GetMapping("/get-all-sujets/")
    public PageResponse<SujetPoleDto> sujets(@RequestParam(required = false) Integer limit,
                                             @RequestParam(required = false) Integer offset) {
        return poleService.sujets(limit, offset);
    }

    @GetMapping("/get-all-commissions/")
    public PageResponse<CommissionPoleDto> commissions(@RequestParam(required = false) Integer limit,
                                                       @RequestParam(required = false) Integer offset) {
        return poleService.commissions(limit, offset);
    }

    @GetMapping("/get-all-candidats/")
    public PageResponse<CandidatureDto> candidats(@RequestParam(required = false) Integer limit,
                                                  @RequestParam(required = false) Integer offset) {
        return poleService.candidats(limit, offset);
    }

    @GetMapping("/get-all-inscriptions/")
    public PageResponse<InscriptionPoleDto> inscriptions(@RequestParam(required = false) Integer limit,
                                                         @RequestParam(required = false) Integer offset) {
        return poleService.inscriptions(limit, offset);
    }

    @GetMapping("/get-all-resultats/")
    public PageResponse<ResultatCandidatDto> resultats(@RequestParam(required = false) Integer limit,
                                                      @RequestParam(required = false) Integer offset) {
        return poleService.resultats(limit, offset);
    }

    @PatchMapping("/update-calendrier/{id}/")
    public CalendrierDto updateCalendrier(@PathVariable Integer id, @Valid @RequestBody CalendrierUpdateDto dto) {
        return poleService.updateCalendrier(id, dto);
    }

    @PatchMapping("/publier-sujets/")
    public PublicationDto publierSujets(@RequestBody(required = false) PublierSujetsDto dto) {
        return poleService.publierSujets(dto == null ? null : dto.ids());
    }

    @GetMapping("/get-decisions-conseil/")
    public PageResponse<DecisionConseilDto> decisionsConseil(@RequestParam(required = false) Integer limit,
                                                             @RequestParam(required = false) Integer offset) {
        return poleService.decisionsConseil(limit, offset);
    }

    @PostMapping("/add-decision-conseil/")
    @ResponseStatus(HttpStatus.CREATED)
    public DecisionConseilDto ajouterDecisionConseil(@Valid @RequestBody DecisionConseilRequest request) {
        return poleService.ajouterDecisionConseil(request);
    }

    @DeleteMapping("/delete-decision-conseil/{id}/")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimerDecisionConseil(@PathVariable Long id) {
        poleService.supprimerDecisionConseil(id);
    }

    @PostMapping("/publier-liste-principale/")
    public PublicationDto publierListePrincipale() {
        return poleService.publierListePrincipale();
    }

    @PostMapping("/publier-liste-attente/")
    public PublicationDto publierListeAttente() {
        return poleService.publierListeAttente();
    }

    @GetMapping("/get-rapport-inscription/")
    public ResponseEntity<byte[]> rapportInscription() {
        return PdfReport.telecharger(rapportService.rapportPole(), "rapport-inscription-pole.pdf");
    }
}
