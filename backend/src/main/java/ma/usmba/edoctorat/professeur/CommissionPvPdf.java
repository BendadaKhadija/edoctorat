package ma.usmba.edoctorat.professeur;

import com.lowagie.text.Document;
import com.lowagie.text.DocumentException;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.PageSize;
import com.lowagie.text.Phrase;
import com.lowagie.text.Rectangle;
import com.lowagie.text.pdf.BaseFont;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import ma.usmba.edoctorat.common.BusinessException;
import ma.usmba.edoctorat.common.Decision;
import ma.usmba.edoctorat.entity.Candidat;
import ma.usmba.edoctorat.entity.Commission;
import ma.usmba.edoctorat.entity.CommissionSelection;
import ma.usmba.edoctorat.entity.Examiner;
import ma.usmba.edoctorat.entity.Professeur;
import ma.usmba.edoctorat.entity.Sujet;
import org.springframework.http.HttpStatus;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * Procès-verbaux en français ou en arabe : par sujet (professeur) et global (directeur de laboratoire).
 * En arabe, tout le texte passe par des cellules, car OpenPDF n'écrit de droite à gauche que dans un tableau.
 */
public final class CommissionPvPdf {

    private static final DateTimeFormatter JOUR = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final DateTimeFormatter HEURE = DateTimeFormatter.ofPattern("HH:mm");
    private static final Color ENTETE = new Color(230, 236, 245);
    private static final List<String> DECISIONS = List.of(Decision.LISTE_PRINCIPALE, Decision.LISTE_ATTENTE,
            Decision.NON_RETENU, Decision.REJETE, Decision.ABSENT);

    private final LanguePv langue;
    private final boolean global;
    private final Font normal;
    private final Font gras;
    private final Font titre;

    private CommissionPvPdf(LanguePv langue, boolean global) {
        this.langue = langue;
        this.global = global;
        if (langue == LanguePv.AR) {
            BaseFont arabe = policeArabe();
            this.normal = new Font(arabe, 10, Font.NORMAL, Color.BLACK);
            this.gras = new Font(arabe, 10, Font.BOLD, Color.BLACK);
            this.titre = new Font(arabe, 17, Font.BOLD, Color.BLACK);
        } else {
            this.normal = FontFactory.getFont(FontFactory.HELVETICA, BaseFont.WINANSI, false, 9, Font.NORMAL, Color.BLACK);
            this.gras = FontFactory.getFont(FontFactory.HELVETICA, BaseFont.WINANSI, false, 9, Font.BOLD, Color.BLACK);
            this.titre = FontFactory.getFont(FontFactory.HELVETICA, BaseFont.WINANSI, false, 15, Font.BOLD, Color.BLACK);
        }
    }

    /** PV d'un sujet ; commission = null quand le PV réunit toutes les commissions du sujet. */
    public static byte[] parSujet(LanguePv langue, Sujet sujet, Commission commission, List<Ligne> lignes) {
        Map<String, String> infos = new LinkedHashMap<>();
        Professeur directeur = sujet.getProfesseur();
        infos.put(langue.t("Sujet", "الموضوع"), valeur(sujet.getTitre()));
        infos.put(langue.t("Professeur", "الأستاذ المشرف"), nom(directeur));
        if (sujet.getCoDirecteur() != null) {
            infos.put(langue.t("Co-directeur", "المشرف المساعد"), nom(sujet.getCoDirecteur()));
        }
        infos.put(langue.t("Laboratoire", "المختبر"), directeur == null || directeur.getLabo() == null
                ? "-" : valeur(directeur.getLabo().getNomLaboratoire()));
        if (commission != null) {
            infos.put(langue.t("Commission", "اللجنة"), libelle(commission));
        }
        return new CommissionPvPdf(langue, false).generer(
                langue.t("Procès-verbal de la commission", "محضر اللجنة"), infos, lignes);
    }

    /** PV global d'un laboratoire : tous ses sujets et toutes ses commissions. */
    public static byte[] global(LanguePv langue, String laboratoire, String directeur, List<Ligne> lignes) {
        Map<String, String> infos = new LinkedHashMap<>();
        infos.put(langue.t("Laboratoire", "المختبر"), valeur(laboratoire));
        infos.put(langue.t("Directeur du laboratoire", "مدير المختبر"), valeur(directeur));
        return new CommissionPvPdf(langue, true).generer(
                langue.t("Procès-verbal global du laboratoire", "المحضر العام للمختبر"), infos, lignes);
    }

    private byte[] generer(String intitule, Map<String, String> infos, List<Ligne> lignes) {
        ByteArrayOutputStream output = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4.rotate(), 30, 30, 30, 30);
        try {
            PdfWriter.getInstance(document, output);
            document.open();

            PdfPTable haut = tableau(1);
            haut.addCell(texte(langue.t("Université Sidi Mohamed Ben Abdellah de Fès",
                    "جامعة سيدي محمد بن عبد الله بفاس"), gras, Element.ALIGN_CENTER));
            haut.addCell(texte(intitule, titre, Element.ALIGN_CENTER));
            haut.setSpacingAfter(8);
            document.add(haut);

            PdfPTable entete = tableau(1);
            infos.forEach((cle, valeur) -> entete.addCell(texte(cle + " : " + valeur, normal, Element.ALIGN_LEFT)));
            entete.addCell(texte(langue.t("Établi le", "حرر بتاريخ") + " : " + LocalDate.now().format(JOUR),
                    normal, Element.ALIGN_LEFT));
            entete.setSpacingAfter(8);
            document.add(entete);

            document.add(candidats(lignes));
            document.add(listes(lignes));
            for (PdfPTable signatures : signatures(lignes)) {
                document.add(signatures);
            }
        } catch (DocumentException e) {
            throw new IllegalStateException("Impossible de generer le PDF de commission", e);
        } finally {
            document.close();
        }
        return output.toByteArray();
    }

    private PdfPTable candidats(List<Ligne> lignes) {
        boolean avecCommission = global || lignes.stream().map(Ligne::commission).distinct().count() > 1;
        List<String> colonnes = new ArrayList<>(List.of(langue.t("Candidat / CNE", "المترشح / CNE")));
        List<Float> largeurs = new ArrayList<>(List.of(2.2f));
        if (global) {
            colonnes.add(langue.t("Sujet / professeur", "الموضوع / الأستاذ المشرف"));
            largeurs.add(3.4f);
        }
        if (avecCommission) {
            colonnes.add(langue.t("Commission", "اللجنة"));
            largeurs.add(2.2f);
        }
        if (!global) {
            colonnes.add(langue.t("Sélection entretien", "مدعو للمقابلة"));
            largeurs.add(1.2f);
        }
        colonnes.addAll(List.of(langue.t("Note dossier", "نقطة الملف"), langue.t("Note écrite", "النقطة الكتابية"),
                langue.t("Note orale", "النقطة الشفوية"),
                langue.t("Langues (dossier / entretien)", "اللغات (الملف / المقابلة)"),
                langue.t("Décision", "القرار")));
        largeurs.addAll(List.of(0.9f, 0.9f, 0.9f, 1.7f, 1.5f));

        PdfPTable table = tableau(colonnes.size());
        float[] tailles = new float[largeurs.size()];
        // De droite à gauche, OpenPDF place la première colonne à droite mais lit les largeurs de gauche à droite
        for (int i = 0; i < tailles.length; i++) {
            tailles[i] = largeurs.get(langue == LanguePv.AR ? tailles.length - 1 - i : i);
        }
        try {
            table.setWidths(tailles);
        } catch (DocumentException e) {
            throw new IllegalStateException(e);
        }
        table.setHeaderRows(1);
        for (String colonne : colonnes) {
            PdfPCell cell = bordee(colonne, gras);
            cell.setBackgroundColor(ENTETE);
            table.addCell(cell);
        }
        for (Ligne ligne : lignes) {
            table.addCell(bordee(ligne.candidat() + "\nCNE : " + ligne.cne(), normal));
            if (global) {
                table.addCell(bordee(ligne.sujet() + "\n" + langue.t("Professeur", "الأستاذ") + " : "
                        + ligne.professeur(), normal));
            }
            if (avecCommission) table.addCell(bordee(ligne.commission(), normal));
            if (!global) table.addCell(bordee(ouiNon(ligne.convoque()), normal));
            table.addCell(bordee(valeur(ligne.noteDossier()), normal));
            table.addCell(bordee(valeur(ligne.noteEcrite()), normal));
            table.addCell(bordee(valeur(ligne.noteEntretien()), normal));
            table.addCell(bordee(nomLangue(ligne.langueDossier()) + " / " + nomLangue(ligne.langueEntretien()), normal));
            table.addCell(bordee(decision(ligne.decision()), normal));
        }
        return table;
    }

    /** Les candidats regroupés par décision. */
    private PdfPTable listes(List<Ligne> lignes) {
        PdfPTable table = tableau(1);
        table.setSpacingBefore(10);
        table.setKeepTogether(true);
        for (String code : DECISIONS) {
            String noms = lignes.stream().filter(l -> code.equals(l.decision())).map(Ligne::candidat)
                    .distinct().sorted().collect(Collectors.joining(langue.t(", ", "، ")));
            table.addCell(texte(decision(code) + " (" + code + ") : "
                    + (noms.isEmpty() ? langue.t("Aucun candidat", "لا يوجد أي مترشح") : noms),
                    normal, Element.ALIGN_LEFT));
        }
        return table;
    }

    /** Un tableau de signatures par commission, plus le directeur pour le PV global. */
    private List<PdfPTable> signatures(List<Ligne> lignes) {
        Map<String, List<String>> membres = new LinkedHashMap<>();
        lignes.stream().filter(l -> !l.membres().isEmpty()).forEach(l -> membres.put(l.commission(), l.membres()));
        List<PdfPTable> tables = new ArrayList<>();
        membres.forEach((commission, noms) -> tables.add(tableauSignatures(
                langue.t("Signatures des membres", "توقيعات أعضاء اللجنة") + " - " + commission, noms)));
        if (global) {
            tables.add(tableauSignatures(langue.t("Validation", "المصادقة"),
                    List.of(langue.t("Directeur du laboratoire", "مدير المختبر"))));
        } else {
            PdfPTable note = tableau(1);
            note.setSpacingBefore(8);
            note.addCell(texte(langue.t("À transmettre au directeur du laboratoire", "يحال على مدير المختبر"),
                    normal, Element.ALIGN_LEFT));
            tables.add(note);
        }
        return tables;
    }

    private PdfPTable tableauSignatures(String intitule, List<String> noms) {
        PdfPTable table = tableau(2);
        table.setWidthPercentage(60);
        table.setHorizontalAlignment(langue == LanguePv.AR ? Element.ALIGN_RIGHT : Element.ALIGN_LEFT);
        table.setSpacingBefore(12);
        table.setKeepTogether(true);
        PdfPCell haut = bordee(intitule, gras);
        haut.setColspan(2);
        haut.setBackgroundColor(ENTETE);
        table.addCell(haut);
        for (String nom : noms) {
            PdfPCell cell = bordee(nom, normal);
            cell.setMinimumHeight(28);
            table.addCell(cell);
            table.addCell(bordee(langue.t("Signature :", "التوقيع :"), normal));
        }
        return table;
    }

    private PdfPTable tableau(int colonnes) {
        PdfPTable table = new PdfPTable(colonnes);
        table.setWidthPercentage(100);
        table.setRunDirection(sens());
        return table;
    }

    private PdfPCell texte(String contenu, Font police, int alignement) {
        PdfPCell cell = bordee(contenu, police);
        cell.setBorder(Rectangle.NO_BORDER);
        cell.setPadding(2);
        cell.setHorizontalAlignment(alignement);
        return cell;
    }

    private PdfPCell bordee(String contenu, Font police) {
        PdfPCell cell = new PdfPCell(new Phrase(contenu, police));
        cell.setRunDirection(sens());
        cell.setPadding(4);
        return cell;
    }

    private int sens() {
        return langue == LanguePv.AR ? PdfWriter.RUN_DIRECTION_RTL : PdfWriter.RUN_DIRECTION_LTR;
    }

    private String decision(String code) {
        if (code == null) return langue.t("En attente", "في الانتظار");
        return switch (code) {
            case Decision.LISTE_PRINCIPALE -> langue.t("Liste principale", "اللائحة الرئيسية");
            case Decision.LISTE_ATTENTE -> langue.t("Liste d'attente", "لائحة الانتظار");
            case Decision.NON_RETENU -> langue.t("Non retenu", "غير مقبول");
            case Decision.REJETE -> langue.t("Dossier rejeté", "ملف مرفوض");
            case Decision.ABSENT -> langue.t("Absent à l'entretien", "غائب عن المقابلة");
            default -> code;
        };
    }

    private String ouiNon(Boolean valeur) {
        if (valeur == null) return langue.t("Non renseigné", "غير محدد");
        return valeur ? langue.t("Oui", "نعم") : langue.t("Non", "لا");
    }

    private String nomLangue(String valeur) {
        if (valeur == null || valeur.isBlank()) return "-";
        if (langue == LanguePv.FR) return valeur;
        return switch (valeur.trim().toLowerCase(Locale.ROOT)) {
            case "français", "francais" -> "الفرنسية";
            case "arabe" -> "العربية";
            case "anglais" -> "الإنجليزية";
            default -> valeur;
        };
    }

    /** Police du système contenant l'arabe (Windows, Linux, macOS) ; elle est incorporée au PDF. */
    private static BaseFont policeArabe() {
        String windows = System.getenv().getOrDefault("windir", "C:/Windows");
        for (Path fichier : Stream.of(windows + "/Fonts/arial.ttf", windows + "/Fonts/tahoma.ttf",
                "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/dejavu/DejaVuSans.ttf",
                "/System/Library/Fonts/Supplemental/Arial.ttf").map(Path::of).toList()) {
            if (Files.isReadable(fichier)) {
                try {
                    return BaseFont.createFont(fichier.toString(), BaseFont.IDENTITY_H, BaseFont.EMBEDDED);
                } catch (IOException | DocumentException e) {
                    // police illisible : on essaie la suivante
                }
            }
        }
        throw new BusinessException(HttpStatus.SERVICE_UNAVAILABLE,
                "PV en arabe indisponible : aucune police arabe (Arial, Tahoma ou DejaVu Sans) sur le serveur");
    }

    private static String libelle(Commission commission) {
        return (commission.getDateCommission() == null ? "-" : commission.getDateCommission().format(JOUR)) + " "
                + (commission.getHeure() == null ? "" : commission.getHeure().format(HEURE)) + " / "
                + valeur(commission.getLieu());
    }

    static String nom(Professeur professeur) {
        return professeur == null || professeur.getUser() == null ? "-"
                : professeur.getUser().getLastName() + " " + professeur.getUser().getFirstName();
    }

    private static String valeur(Object valeur) {
        return valeur == null ? "-" : valeur.toString();
    }

    /** Une ligne du PV : un candidat, pour un sujet et une commission (convoque = null si non renseigné). */
    public record Ligne(String candidat, String cne, String sujet, String professeur, String commission,
                        Boolean convoque, List<String> membres, Float noteDossier, Integer noteEcrite,
                        Integer noteEntretien, String langueDossier, String langueEntretien, String decision) {

        /** evaluation et selection peuvent être null (candidat pas encore examiné). */
        public static Ligne de(LanguePv langue, Sujet sujet, Candidat candidat, Examiner evaluation,
                               CommissionSelection selection) {
            Commission commission = evaluation != null ? evaluation.getCommission()
                    : selection != null ? selection.getCommission() : null;
            List<String> membres = commission == null ? List.of()
                    : commission.getProfesseurs().stream().map(CommissionPvPdf::nom).sorted().toList();
            boolean vide = evaluation == null;
            return new Ligne(nom(langue, candidat), valeur(candidat.getCne()), valeur(sujet.getTitre()),
                    CommissionPvPdf.nom(sujet.getProfesseur()), commission == null ? "-" : libelle(commission),
                    selection == null ? null : Boolean.TRUE.equals(selection.getSelected()), membres,
                    vide ? null : evaluation.getNoteDossier(), vide ? null : evaluation.getNoteEcrite(),
                    vide ? null : evaluation.getNoteEntretien(), vide ? null : evaluation.getLangueDossier(),
                    vide ? null : evaluation.getLangueEntretien(), vide ? null : evaluation.getDecision());
        }

        private static String nom(LanguePv langue, Candidat candidat) {
            if (langue == LanguePv.AR && candidat.getNomCandidatAr() != null && !candidat.getNomCandidatAr().isBlank()) {
                return (candidat.getNomCandidatAr() + " " + (candidat.getPrenomCandidatAr() == null
                        ? "" : candidat.getPrenomCandidatAr())).trim();
            }
            return candidat.getUser() == null ? "-"
                    : candidat.getUser().getLastName() + " " + candidat.getUser().getFirstName();
        }
    }
}
