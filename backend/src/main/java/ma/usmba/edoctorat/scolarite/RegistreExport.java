package ma.usmba.edoctorat.scolarite;

import ma.usmba.edoctorat.common.PdfReport;
import ma.usmba.edoctorat.entity.Inscription;
import ma.usmba.edoctorat.scolarite.dto.DossierDto;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

/** Registre des doctorants inscrits, en CSV (Excel) ou en PDF. */
final class RegistreExport {

    private static final DateTimeFormatter DATE = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private RegistreExport() {
    }

    /** Séparateur « ; » et marque UTF-8 au début : Excel en français ouvre le fichier avec les bons accents. */
    static byte[] csv(List<Inscription> inscrits) {
        StringBuilder csv = new StringBuilder("\uFEFF");
        ajouter(csv, List.of("N° reçu", "Date de dépôt", "CNE", "CIN", "Nom", "Prénom", "Email", "Sujet de thèse",
                "Directeur de thèse", "Formation doctorale", "CED", "Laboratoire"));
        for (Inscription i : inscrits) {
            DossierDto d = DossierDto.from(i);
            ajouter(csv, List.of(RecuDepotPdf.numero(d), date(d.dateDiposeDossier()), d.candidat().cne(),
                    texte(i.getCandidat().getCin()), d.candidat().nom(), d.candidat().prenom(), d.candidat().email(),
                    d.sujet().titre(), d.sujet().directeurThese(), d.sujet().formationDoctorale(), d.sujet().ced(),
                    texte(d.sujet().laboratoire())));
        }
        return csv.toString().getBytes(StandardCharsets.UTF_8);
    }

    static byte[] pdf(List<Inscription> inscrits, String perimetre) {
        List<List<String>> lignes = inscrits.stream().map(DossierDto::from)
                .map(d -> List.of(RecuDepotPdf.numero(d), date(d.dateDiposeDossier()), d.candidat().cne(),
                        d.candidat().nom() + " " + d.candidat().prenom(), d.sujet().titre(),
                        d.sujet().directeurThese(), d.sujet().formationDoctorale(), d.sujet().ced()))
                .toList();
        return PdfReport.tableau("Registre des doctorants inscrits", perimetre,
                List.of("N° reçu", "Déposé le", "CNE", "Doctorant", "Sujet de thèse", "Directeur de thèse",
                        "Formation doctorale", "CED"), lignes);
    }

    private static void ajouter(StringBuilder csv, List<String> valeurs) {
        csv.append(valeurs.stream().map(RegistreExport::cellule).collect(Collectors.joining(";"))).append("\r\n");
    }

    /** Une valeur qui commence par = + - ou @ serait exécutée par Excel comme une formule : on la neutralise. */
    private static String cellule(String valeur) {
        String sure = !valeur.isEmpty() && "=+-@\t\r".indexOf(valeur.charAt(0)) >= 0 ? "'" + valeur : valeur;
        return "\"" + sure.replace("\"", "\"\"") + "\"";
    }

    private static String date(LocalDate date) {
        return date == null ? "" : date.format(DATE);
    }

    private static String texte(String valeur) {
        return valeur == null ? "" : valeur;
    }
}
