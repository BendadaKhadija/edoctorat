package ma.usmba.edoctorat.auth;

import jakarta.validation.Valid;
import ma.usmba.edoctorat.auth.dto.MotDePasseOublieRequest;
import ma.usmba.edoctorat.auth.dto.NouveauMotDePasseRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Mot de passe oublié d'un candidat (public, mêmes URLs que l'ancien backend). */
@RestController
@RequestMapping("/api")
public class MotDePasseController {

    private final MotDePasseService service;

    public MotDePasseController(MotDePasseService service) {
        this.service = service;
    }

    /** {email} → envoie le lien. Même réponse si le compte n'existe pas. */
    @PostMapping("/request-password-reset/")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void demander(@Valid @RequestBody MotDePasseOublieRequest request) {
        service.demander(request.email());
    }

    /** {token, password} → change le mot de passe ; 400 si le lien est faux, expiré ou déjà utilisé. */
    @PatchMapping("/perform-password-reset/")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changer(@Valid @RequestBody NouveauMotDePasseRequest request) {
        service.changer(request.token(), request.password());
    }
}
