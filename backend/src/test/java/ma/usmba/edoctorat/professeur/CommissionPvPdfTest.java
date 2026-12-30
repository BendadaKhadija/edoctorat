package ma.usmba.edoctorat.professeur;

import com.lowagie.text.pdf.PdfReader;
import com.lowagie.text.pdf.parser.PdfTextExtractor;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.stream.IntStream;

import static org.junit.jupiter.api.Assertions.assertTrue;

class CommissionPvPdfTest {

    @Test
    void publieLesListesVidesSansExigerDeCandidatAdmis() throws Exception {
        byte[] pdf = CommissionPvPdf.generer("Proces-verbal", "Commission QA", List.of());

        try (PdfReader reader = new PdfReader(pdf)) {
            String contenu = new PdfTextExtractor(reader).getTextFromPage(1);
            assertTrue(contenu.contains("Liste principale (LP) : Aucun candidat"));
            assertTrue(contenu.contains("Liste d'attente (LA) : Aucun candidat"));
            assertTrue(contenu.contains("Non retenus (AUCUN) : Aucun candidat"));
            assertTrue(contenu.contains("(REJETE) : Aucun candidat"));
            assertTrue(contenu.contains("(ABSENT) : Aucun candidat"));
            assertTrue(contenu.contains("Nombre de candidats non retenus (AUCUN) : 0"));
            assertTrue(contenu.contains("À transmettre au directeur du laboratoire"));
        }
    }

    @Test
    void repeteLEnteteEtConserveLesLignesSurPlusieursPages() throws Exception {
        List<CommissionPvPdf.Ligne> lignes = IntStream.range(0, 100)
                .mapToObj(index -> new CommissionPvPdf.Ligne(
                        "Candidate " + index,
                        "CNE" + index,
                        "Sujet doctoral avec description qui se replie sur plusieurs lignes",
                        "Professeur responsable",
                        "01/12/2026 09:00 / Fes",
                        index % 2 == 0 ? "Oui" : "Non",
                        "Membre de commission: ____________________",
                        "Dossier=17 / Ecrit=16 / Oral=18",
                        "Francais / Arabe",
                        index == 0 ? "LP" : index == 1 ? "AUCUN" : "LA"))
                .toList();
        byte[] pdf = CommissionPvPdf.generer("Proces-verbal", "Commission QA", lignes);

        try (PdfReader reader = new PdfReader(pdf)) {
            assertTrue(reader.getNumberOfPages() > 1);
            String dernierePage = new PdfTextExtractor(reader)
                    .getTextFromPage(reader.getNumberOfPages());
            assertTrue(dernierePage.contains("Candidat / CNE"));
            assertTrue(dernierePage.contains("Sélection entretien"));
            assertTrue(dernierePage.contains("Candidate 99"));
            String premierePage = new PdfTextExtractor(reader).getTextFromPage(1);
            assertTrue(premierePage.contains("Nombre de candidats non retenus (AUCUN) : 1"));
        }
    }
}
