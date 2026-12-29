package ma.usmba.edoctorat.common;

/**
 * Valeurs de professeur_examiner.decision, telles que l'espace professeur les enregistre
 * (LP, LA ou AUCUN). La publication des listes et l'inscription du candidat cherchent ces valeurs.
 */
public final class Decision {

    public static final String LISTE_PRINCIPALE = "LP";
    public static final String LISTE_ATTENTE = "LA";
    public static final String NON_RETENU = "AUCUN";

    private Decision() {
    }
}