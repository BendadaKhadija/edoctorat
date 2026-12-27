package ma.usmba.edoctorat.scolarite;

import jakarta.validation.Valid;
import ma.usmba.edoctorat.common.PageResponse;
import ma.usmba.edoctorat.common.PdfReport;
import ma.usmba.edoctorat.scolarite.dto.ControleDossierRequest;
import ma.usmba.edoctorat.scolarite.dto.DossierDetailDto;
import ma.usmba.edoctorat.scolarite.dto.DossierDto;
import ma.usmba.edoctorat.scolarite.dto.StatistiquesDto;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Espace scolarité (Personne 2) : tableau de bord, contrôle des dossiers, reçu de dépôt et registre. */
@RestController
@RequestMapping("/api/scolarite")
@PreAuthorize("hasRole('DIRECTEUR_SCOLARITE')")
public class ScolariteController {

    private final ScolariteService scolariteService;

    public ScolariteController(ScolariteService scolariteService) {
        this.scolariteService = scolariteService;
    }

    /** recherche : CNE ou nom. valider, formation et ced : filtres, absents = tous. */
    @GetMapping("/")
    public PageResponse<DossierDto> dossiers(@RequestParam(defaultValue = "") String recherche,
                                             @RequestParam(required = false) Boolean valider,
                                             @RequestParam(required = false) Long formation,
                                             @RequestParam(required = false) Long ced,
                                             @RequestParam(required = false) Integer limit,
                                             @RequestParam(required = false) Integer offset) {
        return scolariteService.dossiers(recherche, valider, formation, ced, limit, offset);
    }

    @GetMapping("/statistiques/")
    public StatistiquesDto statistiques() {
        return scolariteService.statistiques();
    }

    /** Doctorants validés, avec les mêmes filtres que la page « Registre ». */
    @GetMapping("/registre/csv/")
    public ResponseEntity<byte[]> registreCsv(@RequestParam(defaultValue = "") String recherche,
                                              @RequestParam(required = false) Long formation,
                                              @RequestParam(required = false) Long ced) {
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_TYPE, "text/csv;charset=UTF-8")
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename("registre-doctorants.csv").build().toString())
                .body(scolariteService.registreCsv(recherche, formation, ced));
    }

    @GetMapping("/registre/pdf/")
    public ResponseEntity<byte[]> registrePdf(@RequestParam(defaultValue = "") String recherche,
                                              @RequestParam(required = false) Long formation,
                                              @RequestParam(required = false) Long ced) {
        return PdfReport.telecharger(scolariteService.registrePdf(recherche, formation, ced), "registre-doctorants.pdf");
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
