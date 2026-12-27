package ma.usmba.edoctorat.inscription;

import jakarta.validation.Valid;
import ma.usmba.edoctorat.inscription.dto.DemandeInscriptionRequest;
import ma.usmba.edoctorat.inscription.dto.InscriptionCandidatRequest;
import ma.usmba.edoctorat.inscription.dto.JetonRequest;
import ma.usmba.edoctorat.inscription.dto.PreInscriptionDto;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Création du compte d'un candidat (public, mêmes URLs que l'ancien backend). */
@RestController
@RequestMapping("/api")
public class InscriptionCandidatController {

    private final InscriptionCandidatService service;

    public InscriptionCandidatController(InscriptionCandidatService service) {
        this.service = service;
    }

    /** {email, nom, prenom} → envoie le lien de confirmation. Même réponse si le compte existe déjà. */
    @PostMapping("/confirm-email/")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void confirmerEmail(@Valid @RequestBody DemandeInscriptionRequest request) {
        service.demander(request);
    }

    /** {token} → {nom, prenom, email} ; 400 si le lien est faux ou expiré. */
    @PostMapping("/verify-token/")
    public PreInscriptionDto verifierJeton(@Valid @RequestBody JetonRequest request) {
        return service.verifier(request.token());
    }

    /** Crée le compte ; le candidat peut ensuite se connecter avec POST /api/token/. */
    @PostMapping("/register/candidat/")
    @ResponseStatus(HttpStatus.CREATED)
    public void inscrire(@Valid @RequestBody InscriptionCandidatRequest request) {
        service.inscrire(request);
    }

    /** Noms des pays, pour la liste du formulaire. */
    @GetMapping("/get-pays/")
    public List<String> pays() {
        return service.pays();
    }
}
