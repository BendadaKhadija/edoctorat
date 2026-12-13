package ma.usmba.edoctorat.common;

import com.lowagie.text.Document;
import com.lowagie.text.DocumentException;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

/**
 * Génère un PDF simple : titre, sous-titre, date, puis un tableau.
 * Utilisé pour le rapport d'inscription (Personne 1) et les PV (Personne 4).
 *
 * Exemple :
 *   byte[] pdf = PdfReport.tableau("Rapport d'inscription", "Pôle des études doctorales",
 *           List.of("Candidat", "CNE", "Sujet"), lignes);
 *   return PdfReport.telecharger(pdf, "rapport-inscription.pdf");
 */
public final class PdfReport {

    private static final Color ENTETE = new Color(230, 236, 245);
    private static final DateTimeFormatter FORMAT_DATE = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

    private PdfReport() {
    }

    /** Construit un PDF (A4 paysage) avec un titre, un sous-titre et un tableau. */
    public static byte[] tableau(String titre, String sousTitre, List<String> colonnes, List<List<String>> lignes) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4.rotate(), 36, 36, 36, 36);
        try {
            PdfWriter.getInstance(document, out);
            document.open();

            Paragraph p = new Paragraph(titre, FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16));
            p.setAlignment(Element.ALIGN_CENTER);
            document.add(p);

            if (sousTitre != null && !sousTitre.isBlank()) {
                Paragraph st = new Paragraph(sousTitre, FontFactory.getFont(FontFactory.HELVETICA, 12));
                st.setAlignment(Element.ALIGN_CENTER);
                document.add(st);
            }

            Font petit = FontFactory.getFont(FontFactory.HELVETICA, 9, Color.DARK_GRAY);
            Paragraph info = new Paragraph("Généré le " + LocalDateTime.now().format(FORMAT_DATE)
                    + " — " + lignes.size() + " ligne(s)", petit);
            info.setAlignment(Element.ALIGN_CENTER);
            info.setSpacingAfter(14);
            document.add(info);

            PdfPTable table = new PdfPTable(colonnes.size());
            table.setWidthPercentage(100);
            table.setHeaderRows(1);
            Font fEntete = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10);
            Font fCellule = FontFactory.getFont(FontFactory.HELVETICA, 9);
            for (String c : colonnes) {
                PdfPCell cell = new PdfPCell(new Phrase(c, fEntete));
                cell.setBackgroundColor(ENTETE);
                cell.setPadding(5);
                table.addCell(cell);
            }
            for (List<String> ligne : lignes) {
                for (String valeur : ligne) {
                    PdfPCell cell = new PdfPCell(new Phrase(valeur == null ? "" : valeur, fCellule));
                    cell.setPadding(4);
                    table.addCell(cell);
                }
            }
            document.add(table);
        } catch (DocumentException e) {
            throw new IllegalStateException("Impossible de générer le PDF", e);
        } finally {
            document.close();
        }
        return out.toByteArray();
    }

    /** Réponse HTTP qui fait télécharger le PDF. */
    public static ResponseEntity<byte[]> telecharger(byte[] pdf, String nomFichier) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDisposition(ContentDisposition.attachment().filename(nomFichier).build());
        return ResponseEntity.ok().headers(headers).body(pdf);
    }
}
