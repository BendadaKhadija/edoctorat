package ma.usmba.edoctorat.professeur;

import com.lowagie.text.pdf.PdfReader;
import com.lowagie.text.pdf.parser.PdfTextExtractor;
import ma.usmba.edoctorat.common.BusinessException;
import ma.usmba.edoctorat.entity.Sujet;
import org.junit.jupiter.api.Assumptions;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.stream.IntStream;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class CommissionPvPdfTest {

    private static Sujet sujet() {
        Sujet sujet = new Sujet();
        sujet.setTitre("Sujet QA");
        return sujet;
    }

    private static CommissionPvPdf.Ligne ligne(int index, String decision) {
        return new CommissionPvPdf.Ligne("Candidate " + index, "CNE" + index,
                "Sujet doctoral avec description qui se replie sur plusieurs lignes", "Professeur responsable",
                "01/12/2026 09:00 / Fes", index % 2 == 0, List.of("Membre Un", "Membre Deux"),
                17f, 16, 18, "Français", "Arabe", decision);
    }

    @Test
    void publieLesListesVidesSansExigerDeCandidatAdmis() throws Exception {
        try (PdfReader reader = new PdfReader(CommissionPvPdf.parSujet(LanguePv.FR, sujet(), null, List.of()))) {
            String contenu = new PdfTextExtractor(reader).getTextFromPage(1);
            for (String code : List.of("LP", "LA", "AUCUN", "REJETE", "ABSENT")) {
                assertTrue(contenu.contains("(" + code + ") : Aucun candidat"), code);
            }
            assertTrue(contenu.contains("À transmettre au directeur du laboratoire"));
        }
    }

    @Test
    void repeteLEnteteEtConserveLesLignesEtLesSignatures() throws Exception {
        List<CommissionPvPdf.Ligne> lignes = IntStream.range(0, 100)
                .mapToObj(i -> ligne(i, i == 0 ? "LP" : i == 1 ? "AUCUN" : null)).toList();

        try (PdfReader reader = new PdfReader(CommissionPvPdf.global(LanguePv.FR, "Labo QA", "Directeur QA", lignes))) {
            StringBuilder contenu = new StringBuilder();
            int entetes = 0;
            for (int page = 1; page <= reader.getNumberOfPages(); page++) {
                String texte = new PdfTextExtractor(reader).getTextFromPage(page);
                if (texte.contains("Candidat / CNE")) entetes++;
                contenu.append(texte);
            }
            assertTrue(entetes > 1);
            for (String attendu : List.of("Candidate 99", "Liste principale (LP) : Candidate 0",
                    "Non retenu (AUCUN) : Candidate 1", "En attente", "Membre Deux", "Directeur du laboratoire")) {
                assertTrue(contenu.toString().contains(attendu), attendu);
            }
        }
    }

    @Test
    void genereLePvEnArabeAvecUnePoliceIncorporee() throws Exception {
        byte[] pdf;
        try {
            pdf = CommissionPvPdf.parSujet(LanguePv.AR, sujet(), null, List.of(ligne(0, "LP")));
        } catch (BusinessException sansPolice) {
            Assumptions.abort("Aucune police arabe sur cette machine");
            return;
        }
        try (PdfReader reader = new PdfReader(pdf)) {
            assertTrue(reader.getNumberOfPages() >= 1);
            String contenu = new PdfTextExtractor(reader).getTextFromPage(1);
            assertFalse(contenu.contains("Liste principale"));
            assertFalse(contenu.contains("Signature"));
        }
    }

    @Test
    void refuseUneLangueInconnue() {
        assertThrows(BusinessException.class, () -> LanguePv.de("en"));
    }
}
