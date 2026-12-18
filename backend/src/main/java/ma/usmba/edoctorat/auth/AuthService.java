package ma.usmba.edoctorat.auth;

import ma.usmba.edoctorat.auth.dto.AccessTokenResponse;
import ma.usmba.edoctorat.auth.dto.TokenResponse;
import ma.usmba.edoctorat.auth.dto.UserInfoDto;
import ma.usmba.edoctorat.common.BusinessException;
import ma.usmba.edoctorat.entity.AuthUser;
import ma.usmba.edoctorat.repository.AuthUserRepository;
import ma.usmba.edoctorat.repository.CandidatRepository;
import ma.usmba.edoctorat.repository.ProfesseurRepository;
import ma.usmba.edoctorat.repository.SujetRepository;
import ma.usmba.edoctorat.security.CurrentUserService;
import ma.usmba.edoctorat.security.JwtService;
import ma.usmba.edoctorat.security.Roles;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/** Connexion des candidats par mot de passe, rafraîchissement du jeton, infos de l'utilisateur connecté. */
@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final AuthUserRepository users;
    private final CandidatRepository candidats;
    private final ProfesseurRepository professeurs;
    private final CurrentUserService currentUserService;
    private final SujetRepository sujets;

    public AuthService(AuthenticationManager authenticationManager, JwtService jwtService,
                       AuthUserRepository users, CandidatRepository candidats,
                       ProfesseurRepository professeurs, CurrentUserService currentUserService,
                       SujetRepository sujets) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.users = users;
        this.candidats = candidats;
        this.professeurs = professeurs;
        this.currentUserService = currentUserService;
        this.sujets = sujets;
    }

    /** POST /api/token/ : vérifie email + mot de passe, puis renvoie {access, refresh}. */
    @Transactional
    public TokenResponse login(String username, String password) {
        Authentication authentication;
        try {
            // Spring Security appelle EdoctoratUserDetailsService puis compare le mot de passe (BCrypt).
            authentication = authenticationManager.authenticate(
                    UsernamePasswordAuthenticationToken.unauthenticated(username.trim(), password));
        } catch (DisabledException e) {
            throw new BusinessException(HttpStatus.UNAUTHORIZED, "Compte désactivé");
        } catch (AuthenticationException e) {
            throw new BusinessException(HttpStatus.UNAUTHORIZED, "Email ou mot de passe incorrect");
        }

        AuthUser user = users.findByUsername(authentication.getName())
                .orElseThrow(() -> new BusinessException(HttpStatus.UNAUTHORIZED, "Utilisateur inconnu"));
        List<String> roles = Roles.de(user);

        // Le TP : seuls les candidats utilisent un mot de passe, le personnel passe par OAuth2.
        if (!roles.contains(Roles.CANDIDAT)) {
            throw new BusinessException(HttpStatus.FORBIDDEN, "Le personnel se connecte avec Google (OAuth2)");
        }

        user.setLastLogin(LocalDateTime.now());
        return new TokenResponse(jwtService.creerAccess(user.getUsername(), roles),
                jwtService.creerRefresh(user.getUsername()));
    }

    /** POST /api/token/refresh/ : un refresh valide donne un nouvel access (rôles relus en base). */
    @Transactional(readOnly = true)
    public AccessTokenResponse refresh(String refresh) {
        Jwt jwt;
        try {
            jwt = jwtService.lire(refresh, JwtService.TYPE_REFRESH);
        } catch (JwtException e) {
            throw new BusinessException(HttpStatus.UNAUTHORIZED, "Jeton de rafraîchissement invalide ou expiré");
        }
        AuthUser user = users.findByUsername(jwt.getSubject())
                .filter(u -> Boolean.TRUE.equals(u.getActive()))
                .orElseThrow(() -> new BusinessException(HttpStatus.UNAUTHORIZED, "Compte introuvable ou désactivé"));
        return new AccessTokenResponse(jwtService.creerAccess(user.getUsername(), Roles.de(user)));
    }

    /** GET /api/get-user-info/ : le Principal (utilisateur du jeton) et ses groupes. */
    @Transactional(readOnly = true)
    public UserInfoDto userInfo() {
        AuthUser user = currentUserService.getCurrentUser();
        String pathPhoto = null;
        UserInfoDto.Misc misc = null;

        var professeur = professeurs.findByUserId(user.getId());
        if (professeur.isPresent()) {
            var p = professeur.get();
            pathPhoto = p.getPathPhoto();
            // Sujets réellement proposés (la colonne nombreProposer n'est pas tenue à jour)
            int proposes = (int) sujets.countByProfesseurId(p.getId());
            misc = new UserInfoDto.Misc(p.getGrade(), p.getNombreEncadrer(), proposes);
        } else {
            pathPhoto = candidats.findByUserId(user.getId()).map(c -> c.getPathPhoto()).orElse(null);
        }

        return new UserInfoDto(user.getLastName(), user.getFirstName(), user.getEmail(), pathPhoto,
                Roles.groupes(user), misc);
    }
}
