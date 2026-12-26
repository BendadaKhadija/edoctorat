package ma.usmba.edoctorat.scolarite;

import jakarta.validation.Valid;
import ma.usmba.edoctorat.common.PageResponse;
import ma.usmba.edoctorat.common.PdfReport;
import ma.usmba.edoctorat.scolarite.dto.ControleDossierRequest;
import ma.usmba.edoctorat.scolarite.dto.DossierDetailDto;
import ma.usmba.edoctorat.scolarite.dto.DossierDto;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Espace scolarité (Personne 2) : contrôle des dossiers déposés et reçu de dépôt. */
@RestController
@RequestMapping("/api/scolarite")
@PreAuthorize("hasRole('DIRECTEUR_SCOLARITE')")
public class ScolariteController {

    private final ScolariteService scolariteService;

    public ScolariteController(ScolariteService scolariteService) {
        this.scolariteService = scolariteService;
    }

    /** recherche : CNE ou nom ; valider : true / false pour filtrer, absent = tous. */
    @GetMapping("/")
    public PageResponse<DossierDto> dossiers(@RequestParam(defaultValue = "") String recherche,
                                             @RequestParam(required = false) Boolean valider,
                                             @RequestParam(required = false) Integer limit,
                                             @RequestParam(required = false) Integer offset) {
        return scolariteService.dossiers(recherche, valider, limit, offset);
    }

    @GetMapping("/{id}/")
    public DossierDetailDto dossier(@PathVariable Long id) {
        return scolariteService.dossier(id);
    }

    @PatchMapping("/{id}/")
    public DossierDto controler(@PathVariable Long id, @Valid @RequestBody ControleDossierRequest request) {
        return scolariteService.controler(id, request);
    }

    @GetMapping("/{id}/recu/")
    public ResponseEntity<byte[]> recu(@PathVariable Long id) {
        return PdfReport.telecharger(scolariteService.recu(id), "recu-depot-" + id + ".pdf");
    }
}
