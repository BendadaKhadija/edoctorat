package ma.usmba.edoctorat.professeur;

import com.lowagie.text.Document;
import com.lowagie.text.DocumentException;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.pdf.BaseFont;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

public final class CommissionPvPdf {

    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");
    private static final List<String> DECISIONS = List.of("LP", "LA", "AUCUN", "REJETE", "ABSENT");
    private static final List<String> DECISION_LABELS = List.of(
            "Liste principale (LP)", "Liste d'attente (LA)", "Non retenus (AUCUN)",
            "Dossiers rejetés (REJETE)", "Absents à l'entretien (ABSENT)");

    private CommissionPvPdf() {
    }

    public static byte[] generer(String titre, String sousTitre, List<Ligne> lignes) {
        ByteArrayOutputStream output = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4.rotate(), 30, 30, 30, 30);
        try {
            PdfWriter.getInstance(document, output);
            document.open();

            Paragraph heading = new Paragraph(titre, FontFactory.getFont(
                    FontFactory.HELVETICA, BaseFont.WINANSI, false, 15, Font.BOLD, Color.BLACK));
            heading.setAlignment(Element.ALIGN_CENTER);
            document.add(heading);

            if (sousTitre != null && !sousTitre.isBlank()) {
                Paragraph subtitle = new Paragraph(sousTitre, FontFactory.getFont(
                        FontFactory.HELVETICA, BaseFont.WINANSI, false, 10,
                        Font.NORMAL, Color.DARK_GRAY));
                subtitle.setAlignment(Element.ALIGN_CENTER);
                subtitle.setSpacingAfter(8);
                document.add(subtitle);
            }

            Map<String, String> nomsParDecision = lignes.stream()
                    .filter(ligne -> DECISIONS.contains(ligne.decision()))
                    .collect(Collectors.groupingBy(
                            Ligne::decision,
                            Collectors.mapping(Ligne::candidat,
                                    Collectors.collectingAndThen(
                                            Collectors.toSet(),
                                            noms -> noms.stream().sorted().collect(Collectors.joining(", "))))));
            for (int index = 0; index < DECISIONS.size(); index++) {
                String noms = nomsParDecision.getOrDefault(DECISIONS.get(index), "Aucun candidat");
                document.add(new Paragraph(DECISION_LABELS.get(index) + " : " + noms,
                        FontFactory.getFont(FontFactory.HELVETICA, BaseFont.WINANSI, false, 9,
                                Font.NORMAL, Color.DARK_GRAY)));
            }
            long nonRetenus = lignes.stream()
                    .filter(ligne -> "AUCUN".equals(ligne.decision()))
                    .count();
            document.add(new Paragraph("Nombre de candidats non retenus (AUCUN) : " + nonRetenus,
                    FontFactory.getFont(FontFactory.HELVETICA, BaseFont.WINANSI, false, 9,
                            Font.NORMAL, Color.DARK_GRAY)));
            document.add(new Paragraph("À transmettre au directeur du laboratoire",
                    FontFactory.getFont(FontFactory.HELVETICA, BaseFont.WINANSI, false, 9,
                            Font.NORMAL, Color.DARK_GRAY)));
            document.add(new Paragraph(" "));

            PdfPTable table = new PdfPTable(8);
            table.setWidths(new float[]{1.9f, 2.0f, 1.8f, 1.7f, 1.2f, 2.2f, 1.8f, 0.9f});
            table.setWidthPercentage(100);
            table.setHeaderRows(1);
            Font headerFont = FontFactory.getFont(FontFactory.HELVETICA, BaseFont.WINANSI,
                    false, 8, Font.BOLD, Color.BLACK);
            Font bodyFont = FontFactory.getFont(FontFactory.HELVETICA, BaseFont.WINANSI,
                    false, 8, Font.NORMAL, Color.DARK_GRAY);
            for (String column : List.of(
                    "Candidat / CNE", "Sujet / professeur", "Commission",
                    "Sélection entretien", "Membres / signatures", "Notes (dossier / ecrit / oral)",
                    "Langues (dossier / entretien)", "Decision")) {
                PdfPCell cell = new PdfPCell(new Phrase(column, headerFont));
                cell.setBackgroundColor(new Color(230, 236, 245));
                cell.setPadding(5);
                table.addCell(cell);
            }
            for (Ligne ligne : lignes) {
                ajouterCellule(table, ligne.candidat() + "\nCNE: " + ligne.cne(), bodyFont);
                ajouterCellule(table, ligne.sujet() + "\nProfesseur: " + ligne.professeur(), bodyFont);
                ajouterCellule(table, ligne.commission(), bodyFont);
                ajouterCellule(table, ligne.selectionEntretien(), bodyFont);
                ajouterCellule(table, ligne.membres(), bodyFont);
                ajouterCellule(table, ligne.notes(), bodyFont);
                ajouterCellule(table, ligne.langues(), bodyFont);
                ajouterCellule(table, ligne.decision(), bodyFont);
            }
            document.add(table);
        } catch (DocumentException e) {
            throw new IllegalStateException("Impossible de generer le PDF de commission", e);
        } finally {
            document.close();
        }
        return output.toByteArray();
    }

    private static void ajouterCellule(PdfPTable table, String valeur, Font font) {
        PdfPCell cell = new PdfPCell(new Phrase(valeur == null ? "" : valeur, font));
        cell.setPadding(4);
        cell.setVerticalAlignment(Element.ALIGN_TOP);
        table.addCell(cell);
    }

    public record Ligne(String candidat, String cne, String sujet, String professeur,
                        String commission, String selectionEntretien, String membres, String notes,
                        String langues, String decision) {
        public Ligne(String candidat, String cne, String sujet, String professeur,
                     String commission, String membres, String notes, String langues,
                     String decision) {
            this(candidat, cne, sujet, professeur, commission, "Non renseigné",
                    membres, notes, langues, decision);
        }
    }
}
