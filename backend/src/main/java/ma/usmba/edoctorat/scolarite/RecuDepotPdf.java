package ma.usmba.edoctorat.scolarite;

import com.lowagie.text.Document;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.Rectangle;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import ma.usmba.edoctorat.scolarite.dto.DossierDto;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;

/** Reçu remis au doctorant après le dépôt de son dossier (A4 portrait, une page). */
final class RecuDepotPdf {

    private static final Color BLEU = new Color(0, 61, 143);
    private static final Color GRIS = new Color(214, 222, 236);
    private static final DateTimeFormatter DATE = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private RecuDepotPdf() {
    }

    static byte[] generer(DossierDto d, String cin) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try (Document doc = new Document(PageSize.A4, 56, 56, 50, 50)) {
            PdfWriter.getInstance(doc, out);
            doc.open();

            PdfPTable entete = new PdfPTable(1);
            entete.setWidthPercentage(100);
            PdfPCell bande = new PdfPCell();
            bande.setBackgroundColor(BLEU);
            bande.setBorder(Rectangle.NO_BORDER);
            bande.setPadding(16);
            bande.addElement(new Paragraph("Université Sidi Mohamed Ben Abdellah de Fès", police(11, Font.NORMAL, Color.WHITE)));
            bande.addElement(new Paragraph("Reçu de dépôt du dossier d'inscription", police(18, Font.BOLD, Color.WHITE)));
            entete.addCell(bande);
            doc.add(entete);

            Paragraph numero = new Paragraph("Reçu n° " + numero(d) + "     Déposé le " + d.dateDiposeDossier().format(DATE), police(11, Font.BOLD, BLEU));
            numero.setSpacingBefore(18);
            numero.setSpacingAfter(12);
            doc.add(numero);

            PdfPTable infos = new PdfPTable(new float[]{1, 2.4f});
            infos.setWidthPercentage(100);
            ligne(infos, "Nom et prénom", d.candidat().nom() + " " + d.candidat().prenom());
            ligne(infos, "CNE", d.candidat().cne());
            ligne(infos, "CIN", cin);
            ligne(infos, "Sujet de thèse", d.sujet().titre());
            ligne(infos, "Directeur de thèse", d.sujet().directeurThese());
            ligne(infos, "Formation doctorale", d.sujet().formationDoctorale());
            ligne(infos, "CED", d.sujet().ced());
            ligne(infos, "Laboratoire", d.sujet().laboratoire());
            doc.add(infos);

            Paragraph titre = new Paragraph("Pièces reçues", police(12, Font.BOLD, BLEU));
            titre.setSpacingBefore(20);
            titre.setSpacingAfter(6);
            doc.add(titre);
            for (PieceDossier piece : PieceDossier.values()) {
                doc.add(new Paragraph("-  " + piece.getLibelle(), police(11, Font.NORMAL, Color.BLACK)));
            }
            if (d.remarque() != null) {
                Paragraph remarque = new Paragraph("Remarque : " + d.remarque(), police(10, Font.ITALIC, Color.DARK_GRAY));
                remarque.setSpacingBefore(12);
                doc.add(remarque);
            }

            Paragraph signature = new Paragraph("Signature et cachet de la scolarité", police(11, Font.NORMAL, Color.BLACK));
            signature.setAlignment(Element.ALIGN_RIGHT);
            signature.setSpacingBefore(46);
            doc.add(signature);
        }
        return out.toByteArray();
    }

    /** Même numéro sur le reçu et dans le registre : année du dépôt + numéro du dossier. */
    static String numero(DossierDto d) {
        String numero = String.format("%05d", d.id());
        return d.dateDiposeDossier() == null ? numero : d.dateDiposeDossier().getYear() + "-" + numero;
    }

    private static void ligne(PdfPTable table, String nom, String valeur) {
        for (Phrase texte : new Phrase[]{new Phrase(nom, police(10, Font.NORMAL, Color.DARK_GRAY)),
                new Phrase(valeur == null ? "-" : valeur, police(11, Font.BOLD, Color.BLACK))}) {
            PdfPCell cell = new PdfPCell(texte);
            cell.setBorder(Rectangle.BOTTOM);
            cell.setBorderColor(GRIS);
            cell.setPaddingTop(7);
            cell.setPaddingBottom(8);
            table.addCell(cell);
        }
    }

    private static Font police(float taille, int style, Color couleur) {
        return FontFactory.getFont(FontFactory.HELVETICA, taille, style, couleur);
    }
}
