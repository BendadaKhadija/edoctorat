package ma.usmba.edoctorat.auth;

import jakarta.validation.Valid;
import ma.usmba.edoctorat.auth.dto.AccessTokenResponse;
import ma.usmba.edoctorat.auth.dto.LoginRequest;
import ma.usmba.edoctorat.auth.dto.RefreshRequest;
import ma.usmba.edoctorat.auth.dto.TokenResponse;
import ma.usmba.edoctorat.auth.dto.UserInfoDto;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Connexion par JWT (mêmes URLs que l'ancien backend Django). */
@RestController
@RequestMapping("/api")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    /** {username, password} → {access, refresh} ; 401 si mauvais identifiants. Public. */
    @PostMapping("/token/")
    public TokenResponse token(@Valid @RequestBody LoginRequest request) {
        return authService.login(request.username(), request.password());
    }

    /** {refresh} → {access}. Public. */
    @PostMapping("/token/refresh/")
    public AccessTokenResponse refresh(@Valid @RequestBody RefreshRequest request) {
        return authService.refresh(request.refresh());
    }

    /** Infos de l'utilisateur connecté. Il faut être connecté. */
    @GetMapping("/get-user-info/")
    public UserInfoDto userInfo() {
        return authService.userInfo();
    }
}
