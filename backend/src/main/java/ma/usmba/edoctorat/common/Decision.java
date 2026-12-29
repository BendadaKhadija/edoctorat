package ma.usmba.edoctorat.common;

/**
 * Valeurs de professeur_examiner.decision, telles que l'espace professeur les enregistre
 * (LP, LA ou AUCUN), plus REJETE (dossier refusé, pas convoqué) et ABSENT (convoqué, ne s'est
 * pas présenté à l'entretien). La publication des listes et l'inscription cherchent LP et LA.
 */
public final class Decision {

    public static final String LISTE_PRINCIPALE = "LP";
    public static final String LISTE_ATTENTE = "LA";
    public static final String NON_RETENU = "AUCUN";
    public static final String REJETE = "REJETE";
    public static final String ABSENT = "ABSENT";

    private Decision() {
    }
}