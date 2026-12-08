package ma.usmba.edoctorat.common;

/** À lancer quand un objet n'existe pas : renvoie 404. */
public class ResourceNotFoundException extends RuntimeException {

    public ResourceNotFoundException(String message) {
        super(message);
    }

    public static ResourceNotFoundException of(String objet, Object id) {
        return new ResourceNotFoundException(objet + " introuvable : " + id);
    }
}
