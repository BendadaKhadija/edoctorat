package ma.usmba.edoctorat.rapport;

import ma.usmba.edoctorat.common.BusinessException;
import ma.usmba.edoctorat.common.PdfReport;
import ma.usmba.edoctorat.entity.Ced;
import ma.usmba.edoctorat.entity.Inscription;
import ma.usmba.edoctorat.repository.CedRepository;
import ma.usmba.edoctorat.repository.InscriptionRepository;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.format.DateTimeFormatter;
import java.util.List;

/** Rapport d'inscription en PDF : toutes les inscriptions (pôle) ou celles d'un CED. */
@Service
@Transactional(readOnly = true)
public class RapportInscriptionService {

    private static final List<String> COLONNES = List.of(
            "Candidat", "CNE", "Sujet", "Formation doctorale", "Date de dépôt", "Validée", "Remarque");
    private static final DateTimeFormatter FORMAT_DATE = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private final InscriptionRepository inscriptionRepository;
    private final CedRepository cedRepository;

    public RapportInscriptionService(InscriptionRepository inscriptionRepository, CedRepository cedRepository) {
        this.inscriptionRepository = inscriptionRepository;
        this.cedRepository = cedRepository;
    }

    public byte[] rapportPole() {
        List<Inscription> inscriptions = inscriptionRepository.findAll(Sort.by("id"));
        return PdfReport.tableau("Rapport d'inscription", "Pôle des études doctorales", COLONNES, lignes(inscriptions));
    }

    public byte[] rapportCed(Long directeurId) {
        Ced ced = cedRepository.findByDirecteurId(directeurId)
                .orElseThrow(() -> new BusinessException(HttpStatus.FORBIDDEN, "Vous n'êtes directeur d'aucun CED"));
        List<Inscription> inscriptions = inscriptionRepository.findBySujetFormationDoctoraleCedIdOrderById(ced.getId());
        return PdfReport.tableau("Rapport d'inscription", "CED : " + ced.getTitre(), COLONNES, lignes(inscriptions));
    }

    private List<List<String>> lignes(List<Inscription> inscriptions) {
        return inscriptions.stream().map(i -> List.of(
                i.getCandidat().getUser().getLastName() + " " + i.getCandidat().getUser().getFirstName(),
                i.getCandidat().getCne(),
                i.getSujet().getTitre(),
                i.getSujet().getFormationDoctorale().getTitre(),
                i.getDateDiposeDossier() == null ? "" : i.getDateDiposeDossier().format(FORMAT_DATE),
                Boolean.TRUE.equals(i.getValider()) ? "Oui" : "Non",
                i.getRemarque() == null ? "" : i.getRemarque()
        )).toList();
    }
}
