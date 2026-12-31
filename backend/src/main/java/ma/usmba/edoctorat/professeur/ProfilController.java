package ma.usmba.edoctorat.professeur;

import jakarta.validation.Valid;
import ma.usmba.edoctorat.professeur.dto.ProfilProfesseurDto;
import ma.usmba.edoctorat.professeur.dto.ProfilRequest;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

/** « Mon profil », partagé par le professeur et le directeur de laboratoire. */
@RestController
@RequestMapping("/api/professeur/profil")
@PreAuthorize("hasAnyRole('PROFESSEUR', 'DIRECTEUR_LABO')")
public class ProfilController {

    private final ProfilService service;

    public ProfilController(ProfilService service) {
        this.service = service;
    }

    @GetMapping("/")
    public ProfilProfesseurDto profil() {
        return service.profil();
    }

    @PutMapping(path = "/", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ProfilProfesseurDto modifier(@Valid @ModelAttribute ProfilRequest requete,
                                        @RequestParam(required = false) MultipartFile photo) {
        return service.modifier(requete, photo);
    }
}
