package ma.usmba.edoctorat.security;

import ma.usmba.edoctorat.common.BusinessException;
import ma.usmba.edoctorat.entity.AuthUser;
import ma.usmba.edoctorat.entity.Candidat;
import ma.usmba.edoctorat.entity.Professeur;
import ma.usmba.edoctorat.repository.AuthUserRepository;
import ma.usmba.edoctorat.repository.CandidatRepository;
import ma.usmba.edoctorat.repository.ProfesseurRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

/** Donne l'utilisateur connecté. Utilisé par toute l'équipe. */
@Service
public class CurrentUserService {

    private final AuthUserRepository users;
    private final CandidatRepository candidats;
    private final ProfesseurRepository professeurs;

    @Value("${app.dev-user-id:0}")     // mode dev : utilisateur fixe (0 = désactivé)
    private Integer devUserId;

    public CurrentUserService(AuthUserRepository users, CandidatRepository candidats,
                              ProfesseurRepository professeurs) {
        this.users = users;
        this.candidats = candidats;
        this.professeurs = professeurs;
    }

    public AuthUser getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        // 1) vrai utilisateur connecté : le username vient du jeton JWT (JwtAuthenticationFilter)
        if (auth != null && auth.isAuthenticated() && !(auth instanceof AnonymousAuthenticationToken)) {
            return users.findByUsername(auth.getName())
                    .orElseThrow(() -> new BusinessException(HttpStatus.UNAUTHORIZED, "Utilisateur inconnu"));
        }
        // 2) mode dev : utilisateur choisi dans application-local.properties
        if (devUserId != null && devUserId > 0) {
            return users.findById(devUserId)
                    .orElseThrow(() -> new BusinessException(HttpStatus.UNAUTHORIZED, "app.dev-user-id introuvable"));
        }
        throw new BusinessException(HttpStatus.UNAUTHORIZED, "Non connecté");
    }

    public Candidat getCurrentCandidat() {
        return candidats.findByUserId(getCurrentUser().getId())
                .orElseThrow(() -> new BusinessException(HttpStatus.FORBIDDEN, "Pas un candidat"));
    }

    public Professeur getCurrentProfesseur() {
        return professeurs.findByUserId(getCurrentUser().getId())
                .orElseThrow(() -> new BusinessException(HttpStatus.FORBIDDEN, "Pas un professeur"));
    }
}