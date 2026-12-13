package ma.usmba.edoctorat.commission;

import jakarta.validation.Valid;
import ma.usmba.edoctorat.commission.dto.CommissionDto;
import ma.usmba.edoctorat.commission.dto.CommissionRequest;
import ma.usmba.edoctorat.common.PageResponse;
import ma.usmba.edoctorat.security.CurrentUserService;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * Commissions du directeur de labo.
 * Le professeur connecté est donné par CurrentUserService (Personne 2).
 */
@RestController
@RequestMapping("/api/commission")
@PreAuthorize("hasRole('DIRECTEUR_LABO')")
public class CommissionController {

    private final CommissionService commissionService;
    private final CurrentUserService currentUserService;

    public CommissionController(CommissionService commissionService, CurrentUserService currentUserService) {
        this.commissionService = commissionService;
        this.currentUserService = currentUserService;
    }

    @GetMapping("/")
    public PageResponse<CommissionDto> list(@RequestParam(required = false) Integer limit,
                                            @RequestParam(required = false) Integer offset) {
        return commissionService.list(currentUserService.getCurrentProfesseur().getId(), limit, offset);
    }

    @PostMapping("/")
    @ResponseStatus(HttpStatus.CREATED)
    public CommissionDto create(@Valid @RequestBody CommissionRequest request) {
        return commissionService.create(currentUserService.getCurrentProfesseur().getId(), request);
    }

    @PutMapping("/{id}/")
    public CommissionDto update(@PathVariable Long id,
                                @Valid @RequestBody CommissionRequest request) {
        return commissionService.update(currentUserService.getCurrentProfesseur().getId(), id, request);
    }

    @DeleteMapping("/{id}/")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        commissionService.delete(currentUserService.getCurrentProfesseur().getId(), id);
    }
}
