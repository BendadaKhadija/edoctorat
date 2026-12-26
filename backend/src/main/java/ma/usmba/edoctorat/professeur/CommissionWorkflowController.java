package ma.usmba.edoctorat.professeur;

import jakarta.validation.Valid;
import ma.usmba.edoctorat.professeur.dto.SelectionDto;
import ma.usmba.edoctorat.professeur.dto.SelectionRequest;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/commissions")
@PreAuthorize("hasRole('PROFESSEUR')")
public class CommissionWorkflowController {

    private final CommissionWorkflowService service;

    public CommissionWorkflowController(CommissionWorkflowService service) {
        this.service = service;
    }

    @GetMapping("/{commissionId}/sujets/{sujetId}/selection/")
    public SelectionDto selection(@PathVariable Long commissionId,
                                  @PathVariable Long sujetId) {
        return service.candidatsSelection(commissionId, sujetId);
    }

    @PutMapping("/{commissionId}/sujets/{sujetId}/selection/")
    public SelectionDto enregistrer(@PathVariable Long commissionId,
                                    @PathVariable Long sujetId,
                                    @Valid @RequestBody SelectionRequest request) {
        return service.enregistrerSelection(commissionId, sujetId, request);
    }

    @PostMapping("/{commissionId}/sujets/{sujetId}/selection/valider/")
    public SelectionDto valider(@PathVariable Long commissionId,
                                @PathVariable Long sujetId) {
        return service.validerEtNotifier(commissionId, sujetId);
    }
}
