package ma.usmba.edoctorat.security;

import ma.usmba.edoctorat.entity.AuthUser;
import ma.usmba.edoctorat.repository.AuthUserRepository;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Authentication : Spring Security appelle cette classe pour trouver l'utilisateur
 * qui essaie de se connecter, puis compare le mot de passe avec BCrypt.
 * On lit auth_user (mot de passe haché) et auth_user_groups (les rôles).
 */
@Service
public class EdoctoratUserDetailsService implements UserDetailsService {

    private final AuthUserRepository users;

    public EdoctoratUserDetailsService(AuthUserRepository users) {
        this.users = users;
    }

    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String username) {
        // Le candidat tape son email : on cherche d'abord le username, puis l'email.
        AuthUser user = users.findByUsername(username)
                .or(() -> users.findByEmailIgnoreCase(username))
                .orElseThrow(() -> new UsernameNotFoundException("Utilisateur inconnu"));

        return User.withUsername(user.getUsername())
                .password(user.getPassword())                  // haché en BCrypt ($2a$...)
                .disabled(!Boolean.TRUE.equals(user.getActive()))
                .authorities(Roles.de(user).toArray(String[]::new))
                .build();
    }
}
