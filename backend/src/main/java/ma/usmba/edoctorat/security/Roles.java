package ma.usmba.edoctorat.security;

import ma.usmba.edoctorat.entity.AuthGroup;
import ma.usmba.edoctorat.entity.AuthUser;

import java.util.List;
import java.util.Locale;

/**
 * Passage des groupes de la base (auth_group) aux rôles Spring Security.
 * Exemple : groupe "directeur_labo" → rôle "ROLE_DIRECTEUR_LABO",
 * ce qui permet d'écrire @PreAuthorize("hasRole('DIRECTEUR_LABO')").
 */
public final class Roles {

    public static final String CANDIDAT = "ROLE_CANDIDAT";

    private Roles() {
    }

    public static String depuisGroupe(String groupe) {
        return "ROLE_" + groupe.trim().toUpperCase(Locale.ROOT);
    }

    /** Tous les rôles d'un utilisateur (un directeur de labo a aussi ROLE_PROFESSEUR). */
    public static List<String> de(AuthUser user) {
        return user.getGroups().stream()
                .map(AuthGroup::getName)
                .map(Roles::depuisGroupe)
                .sorted()
                .toList();
    }

    /** Les noms de groupes tels quels ("candidat", "professeur"...), pour le frontend. */
    public static List<String> groupes(AuthUser user) {
        return user.getGroups().stream()
                .map(AuthGroup::getName)
                .sorted()
                .toList();
    }
}
