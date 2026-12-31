package ma.usmba.edoctorat.professeur;

import ma.usmba.edoctorat.common.BusinessException;

/** Langue d'un procès-verbal : ?langue=fr (par défaut) ou ?langue=ar. */
public enum LanguePv {
    FR, AR;

    public static LanguePv de(String code) {
        if (code == null || code.isBlank() || code.equalsIgnoreCase("fr")) return FR;
        if (code.equalsIgnoreCase("ar")) return AR;
        throw new BusinessException("Langue du PV invalide : fr ou ar");
    }

    /** Choisit le texte de cette langue. */
    String t(String francais, String arabe) {
        return this == AR ? arabe : francais;
    }

    /** "pv-sujet-3" -> "pv-sujet-3.pdf" ou "pv-sujet-3-ar.pdf". */
    public String nomFichier(String base) {
        return base + (this == AR ? "-ar" : "") + ".pdf";
    }
}
