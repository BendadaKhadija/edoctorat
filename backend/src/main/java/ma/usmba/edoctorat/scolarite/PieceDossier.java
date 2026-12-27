package ma.usmba.edoctorat.scolarite;

/** Pièces que le doctorant dépose à la scolarité. Pour changer la liste, modifier seulement cette classe. */
public enum PieceDossier {

    CIN("Copie de la CIN"),
    PHOTO("Photos d'identité"),
    CV("Curriculum vitae"),
    DIPLOMES("Copies certifiées des diplômes"),
    RELEVES("Relevés de notes");

    private final String libelle;

    PieceDossier(String libelle) {
        this.libelle = libelle;
    }

    public String getLibelle() {
        return libelle;
    }
}
