package ma.usmba.edoctorat.ced;

import ma.usmba.edoctorat.common.PageResponse;
import ma.usmba.edoctorat.common.PdfReport;
import ma.usmba.edoctorat.rapport.RapportInscriptionService;
import org.springframework.http.ResponseEntity;
import ma.usmba.edoctorat.pole.dto.CandidatureDto;
import ma.usmba.edoctorat.pole.dto.CommissionPoleDto;
import ma.usmba.edoctorat.pole.dto.InscriptionPoleDto;
import ma.usmba.edoctorat.pole.dto.ResultatCandidatDto;
import ma.usmba.edoctorat.pole.dto.SujetPoleDto;
import ma.usmba.edoctorat.security.CurrentUserService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Espace du directeur de CED.
 * Le professeur connecté est donné par CurrentUserService (Personne 2).
 */
@RestController
@RequestMapping("/api")
@PreAuthorize("hasRole('DIRECTEUR_CED')")
public class CedController {

    private final CedService cedService;
    private final CurrentUserService currentUserService;
    private final RapportInscriptionService rapportService;

    public CedController(CedService cedService, CurrentUserService currentUserService,
                         RapportInscriptionService rapportService) {
        this.cedService = cedService;
        this.currentUserService = currentUserService;
        this.rapportService = rapportService;
    }

    @GetMapping("/get-ced-sujets/")
    public PageResponse<SujetPoleDto> sujets(@RequestParam(required = false) Integer limit,
                                             @RequestParam(required = false) Integer offset) {
        return cedService.sujets(currentUserService.getCurrentProfesseur().getId(), limit, offset);
    }

    @GetMapping("/get-ced-candidats/")
    public PageResponse<CandidatureDto> candidats(@RequestParam(required = false) Integer limit,
                                                  @RequestParam(required = false) Integer offset) {
        return cedService.candidats(currentUserService.getCurrentProfesseur().getId(), limit, offset);
    }

    @GetMapping("/get-ced-commissions/")
    public PageResponse<CommissionPoleDto> commissions(@RequestParam(required = false) Integer limit,
                                                       @RequestParam(required = false) Integer offset) {
        return cedService.commissions(currentUserService.getCurrentProfesseur().getId(), limit, offset);
    }

    @GetMapping("/get-ced-resultats/")
    public PageResponse<ResultatCandidatDto> resultats(@RequestParam(required = false) Integer limit,
                                                  @RequestParam(required = false) Integer offset) {
        return cedService.resultats(currentUserService.getCurrentProfesseur().getId(), limit, offset);
    }

    @GetMapping("/get-ced-inscrits/")
    public PageResponse<InscriptionPoleDto> inscrits(@RequestParam(required = false) Integer limit,
                                                     @RequestParam(required = false) Integer offset) {
        return cedService.inscrits(currentUserService.getCurrentProfesseur().getId(), limit, offset);
    }

    @GetMapping("/get-ced-rapport-inscription/")
    public ResponseEntity<byte[]> rapportInscription() {
        return PdfReport.telecharger(rapportService.rapportCed(currentUserService.getCurrentProfesseur().getId()),
                "rapport-inscription-ced.pdf");
    }
}
