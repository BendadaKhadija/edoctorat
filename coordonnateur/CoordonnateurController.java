package ma.usmba.edoctorat.coordonnateur;

import ma.usmba.edoctorat.common.PageResponse;
import ma.usmba.edoctorat.pole.dto.InscriptionPoleDto;
import ma.usmba.edoctorat.security.CurrentUserService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Espace du coordonnateur de formation doctorale. */
@RestController
@RequestMapping("/api")
@PreAuthorize("hasRole('COORDONNATEUR_FORMATION')")
public class CoordonnateurController {

    private final CoordonnateurService coordonnateurService;
    private final CurrentUserService currentUserService;

    public CoordonnateurController(CoordonnateurService coordonnateurService, CurrentUserService currentUserService) {
        this.coordonnateurService = coordonnateurService;
        this.currentUserService = currentUserService;
    }

    @GetMapping("/get-coordonnateur-inscrits/")
    public PageResponse<InscriptionPoleDto> inscrits(@RequestParam(required = false) Integer limit,
                                                     @RequestParam(required = false) Integer offset) {
        return coordonnateurService.inscrits(currentUserService.getCurrentProfesseur().getId(), limit, offset);
    }
}
