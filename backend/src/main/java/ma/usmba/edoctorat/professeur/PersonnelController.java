package ma.usmba.edoctorat.professeur;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@PreAuthorize("hasAnyRole('PROFESSEUR', 'DIRECTEUR_LABO')")
public class PersonnelController {

    private final ProfesseurService professeurService;

    public PersonnelController(ProfesseurService professeurService) {
        this.professeurService = professeurService;
    }

    @PostMapping("/convoque-candidat/{id}/")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void convoquer(@PathVariable Long id) {
        professeurService.envoyerNotification(id);
    }

    @GetMapping("/dossiers/{candidatId}/")
    public ma.usmba.edoctorat.professeur.dto.DossierCandidatDto dossier(@PathVariable Long candidatId) {
        return professeurService.dossierCandidat(candidatId);
    }
}
