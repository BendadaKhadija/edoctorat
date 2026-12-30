package ma.usmba.edoctorat.labo;

import ma.usmba.edoctorat.common.BusinessException;
import ma.usmba.edoctorat.common.OffsetPageRequest;
import ma.usmba.edoctorat.common.PageResponse;
import ma.usmba.edoctorat.common.PeriodeService;
import ma.usmba.edoctorat.common.ResourceNotFoundException;
import ma.usmba.edoctorat.common.PdfReport;
import ma.usmba.edoctorat.entity.*;
import ma.usmba.edoctorat.pole.dto.CandidatureDto;
import ma.usmba.edoctorat.pole.dto.CandidatRefDto;
import ma.usmba.edoctorat.pole.dto.ResultatCandidatDto;
import ma.usmba.edoctorat.pole.dto.InscriptionPoleDto;
import ma.usmba.edoctorat.professeur.dto.ExaminerRequest;
import ma.usmba.edoctorat.professeur.dto.SujetDto;
import ma.usmba.edoctorat.professeur.dto.SujetRequest;
import ma.usmba.edoctorat.professeur.CommissionPvPdf;
import ma.usmba.edoctorat.professeur.ProfesseurService;
import ma.usmba.edoctorat.publics.dto.ProfesseurRefDto;
import ma.usmba.edoctorat.publics.dto.RefDto;
import ma.usmba.edoctorat.repository.*;
import ma.usmba.edoctorat.security.CurrentUserService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import org.springframework.web.multipart.MultipartFile;

@Service
@Transactional(readOnly = true)
public class LaboService {

    private final CurrentUserService currentUserService;
    private final LaboratoireRepository laboratoireRepository;
    private final ProfesseurRepository professeurRepository;
    private final SujetRepository sujetRepository;
    private final FormationDoctoraleRepository formationRepository;
    private final PostulerRepository postulerRepository;
    private final ExaminerRepository examinerRepository;
    private final NotificationRepository notificationRepository;
    private final CommissionRepository commissionRepository;
    private final InscriptionRepository inscriptionRepository;
    private final PeriodeService periodeService;

    public LaboService(CurrentUserService currentUserService,
                       LaboratoireRepository laboratoireRepository,
                       ProfesseurRepository professeurRepository,
                       SujetRepository sujetRepository,
                       FormationDoctoraleRepository formationRepository,
                       PostulerRepository postulerRepository,
                       ExaminerRepository examinerRepository,
                       NotificationRepository notificationRepository,
                       CommissionRepository commissionRepository,
                       InscriptionRepository inscriptionRepository,
                       PeriodeService periodeService) {
        this.currentUserService = currentUserService;
        this.laboratoireRepository = laboratoireRepository;
        this.professeurRepository = professeurRepository;
        this.sujetRepository = sujetRepository;
        this.formationRepository = formationRepository;
        this.postulerRepository = postulerRepository;
        this.examinerRepository = examinerRepository;
        this.notificationRepository = notificationRepository;
        this.commissionRepository = commissionRepository;
        this.inscriptionRepository = inscriptionRepository;
        this.periodeService = periodeService;
    }

    private Laboratoire laboratoireCourant() {
        Professeur directeur = currentUserService.getCurrentProfesseur();
        return laboratoireRepository.findByDirecteurId(directeur.getId())
                .orElseThrow(() -> new BusinessException(HttpStatus.FORBIDDEN,
                        "Vous n'etes directeur d'aucun laboratoire"));
    }

    public PageResponse<SujetDto> sujets(Integer limit, Integer offset) {
        Laboratoire laboratoire = laboratoireCourant();
        Page<Sujet> page = sujetRepository.findByProfesseurLaboId(
                laboratoire.getId(), OffsetPageRequest.of(limit, offset));
        return PageResponse.of(page.map(SujetDto::from));
    }

    @Transactional
    public SujetDto creerSujet(SujetRequest request) {
        periodeService.verifier(ProfesseurService.PERIODE_SUJETS);
        Laboratoire laboratoire = laboratoireCourant();
        Sujet sujet = new Sujet();
        appliquerSujet(sujet, request, laboratoire);
        return SujetDto.from(sujetRepository.save(sujet));
    }

    @Transactional
    public SujetDto modifierSujet(Long id, SujetRequest request) {
        periodeService.verifier(ProfesseurService.PERIODE_SUJETS);
        Laboratoire laboratoire = laboratoireCourant();
        Sujet sujet = sujetRepository.findById(id)
                .filter(s -> s.getProfesseur().getLabo() != null
                        && Objects.equals(s.getProfesseur().getLabo().getId(), laboratoire.getId()))
                .orElseThrow(() -> ResourceNotFoundException.of("Sujet", id));
        appliquerSujet(sujet, request, laboratoire);
        return SujetDto.from(sujetRepository.save(sujet));
    }

    @Transactional
    public void supprimerSujet(Long id) {
        periodeService.verifier(ProfesseurService.PERIODE_SUJETS);
        Laboratoire laboratoire = laboratoireCourant();
        Sujet sujet = sujetRepository.findById(id)
                .filter(s -> s.getProfesseur().getLabo() != null
                        && Objects.equals(s.getProfesseur().getLabo().getId(), laboratoire.getId()))
                .orElseThrow(() -> ResourceNotFoundException.of("Sujet", id));
        if (!postulerRepository.findBySujetProfesseurLaboId(laboratoire.getId()).stream()
                .filter(p -> p.getSujet().getId().equals(id)).toList().isEmpty()) {
            throw new BusinessException(HttpStatus.CONFLICT, "Des candidatures sont associees a ce sujet");
        }
        sujetRepository.delete(sujet);
    }

    private void appliquerSujet(Sujet sujet, SujetRequest request, Laboratoire laboratoire) {
        Professeur professeur = request.professeurId() == null
                ? null
                : professeurRepository.findById(request.professeurId())
                .orElseThrow(() -> ResourceNotFoundException.of("Professeur", request.professeurId()));
        if (professeur == null) {
            throw new BusinessException("Un professeur du laboratoire est obligatoire");
        }
        if (professeur.getLabo() == null
                || !Objects.equals(professeur.getLabo().getId(), laboratoire.getId())) {
            throw new BusinessException("Le professeur doit appartenir au laboratoire");
        }
        FormationDoctorale formation = formationRepository.findById(request.formationDoctoraleId())
                .orElseThrow(() -> ResourceNotFoundException.of("Formation doctorale", request.formationDoctoraleId()));

        Professeur coDirecteur = null;
        if (request.coDirecteurId() != null) {
            coDirecteur = professeurRepository.findById(request.coDirecteurId())
                    .orElseThrow(() -> ResourceNotFoundException.of("Professeur", request.coDirecteurId()));
            if (coDirecteur.getId().equals(professeur.getId())) {
                throw new BusinessException("Le co-directeur doit etre different du directeur du sujet");
            }
            // Un professeur peut avoir choisi un co-directeur d'un autre laboratoire : on le conserve
            boolean dejaCoDirecteur = sujet.getCoDirecteur() != null
                    && Objects.equals(sujet.getCoDirecteur().getId(), coDirecteur.getId());
            if (!dejaCoDirecteur && (coDirecteur.getLabo() == null
                    || !Objects.equals(coDirecteur.getLabo().getId(), laboratoire.getId()))) {
                throw new BusinessException("Le co-directeur doit appartenir au laboratoire");
            }
        }
        sujet.setTitre(request.titre().trim());
        sujet.setDescription(request.description());
        sujet.setFormationDoctorale(formation);
        sujet.setCoDirecteur(coDirecteur);
        sujet.setProfesseur(professeur);
        // "publier" n'est jamais modifie ici : seul le directeur de pole publie les sujets
    }

    public PageResponse<ProfesseurRefDto> professeurs(Integer limit, Integer offset) {
        Laboratoire laboratoire = laboratoireCourant();
        List<ProfesseurRefDto> professeurs = professeurRepository.findByLaboId(laboratoire.getId())
                .stream().map(ProfesseurRefDto::from).toList();
        Page<ProfesseurRefDto> page = pageList(professeurs, limit, offset);
        return PageResponse.of(page);
    }

    public PageResponse<CandidatureDto> candidats(Integer limit, Integer offset) {
        Laboratoire laboratoire = laboratoireCourant();
        List<Postuler> candidatures = postulerRepository.findBySujetProfesseurLaboId(laboratoire.getId());
        Page<Postuler> page = pageList(candidatures, limit, offset);
        return PageResponse.of(page.map(p -> new CandidatureDto(
                p.getId(),
                CandidatRefDto.from(p.getCandidat()),
                new RefDto(p.getSujet().getId(), p.getSujet().getTitre()),
                p.getSujet().getProfesseur().getUser().getLastName() + " "
                        + p.getSujet().getProfesseur().getUser().getFirstName(),
                examinerRepository.findFirstByCandidatIdAndSujetId(
                                p.getCandidat().getId(), p.getSujet().getId())
                        .map(ma.usmba.edoctorat.pole.dto.ResultatDto::from)
                        .orElse(null)
        )));
    }

    public PageResponse<CandidatureDto> candidatsSujet(Long sujetId, Integer limit, Integer offset) {
        Laboratoire laboratoire = laboratoireCourant();
        Sujet sujet = sujetRepository.findById(sujetId)
                .filter(s -> s.getProfesseur().getLabo() != null
                        && Objects.equals(s.getProfesseur().getLabo().getId(), laboratoire.getId()))
                .orElseThrow(() -> ResourceNotFoundException.of("Sujet", sujetId));
        List<Postuler> candidatures = postulerRepository.findBySujetProfesseurLaboId(laboratoire.getId()).stream()
                .filter(p -> p.getSujet().getId().equals(sujet.getId())).toList();
        Page<Postuler> page = pageList(candidatures, limit, offset);
        return PageResponse.of(page.map(p -> new CandidatureDto(
                p.getId(), CandidatRefDto.from(p.getCandidat()),
                new RefDto(p.getSujet().getId(), p.getSujet().getTitre()),
                p.getSujet().getProfesseur().getUser().getLastName() + " "
                        + p.getSujet().getProfesseur().getUser().getFirstName(),
                examinerRepository.findFirstByCandidatIdAndSujetId(
                                p.getCandidat().getId(), p.getSujet().getId())
                        .map(ma.usmba.edoctorat.pole.dto.ResultatDto::from).orElse(null))));
    }

    @Transactional
    public ResultatCandidatDto validerExaminer(Long examinerId, ExaminerRequest request) {
        Laboratoire laboratoire = laboratoireCourant();
        Examiner examiner = examinerRepository.findById(examinerId)
                .filter(e -> e.getCommission().getLabo() != null
                        && Objects.equals(e.getCommission().getLabo().getId(), laboratoire.getId()))
                .orElseThrow(() -> ResourceNotFoundException.of("Evaluation", examinerId));
        String decisionDemandee = request.decision() == null
                ? null : request.decision().trim().toUpperCase(Locale.ROOT);
        if (Boolean.TRUE.equals(examiner.getValider())
                && (request.noteDossier() != null
                || request.noteEntretien() != null
                || request.noteEcrite() != null
                || request.langueDossier() != null
                || request.langueEntretien() != null
                || (decisionDemandee != null
                && !Objects.equals(decisionDemandee, examiner.getDecision()))
                || Boolean.FALSE.equals(request.valider()))) {
            throw new BusinessException(HttpStatus.CONFLICT,
                    "Cette decision est definitive et ne peut plus etre modifiee");
        }
        if (request.valider() != null) examiner.setValider(request.valider());
        if (request.decision() != null) {
            // REJETE et ABSENT dependent de la convocation : seule la commission les saisit
            if (!Objects.equals(decisionDemandee, examiner.getDecision())
                    && !Set.of("LP", "LA", "AUCUN").contains(decisionDemandee)) {
                throw new BusinessException("Decision invalide : LP, LA ou AUCUN "
                        + "(REJETE et ABSENT sont saisis par la commission)");
            }
            examiner.setDecision(decisionDemandee);
        }
        if (Boolean.TRUE.equals(request.valider()) && examiner.getDecision() == null) {
            throw new BusinessException("Une decision est requise avant validation");
        }
        return ResultatCandidatDto.from(examinerRepository.save(examiner));
    }

    @Transactional
    public void convoquer(Long examinerId) {
        Laboratoire laboratoire = laboratoireCourant();
        Examiner examiner = examinerRepository.findById(examinerId)
                .filter(e -> e.getCommission().getLabo() != null
                        && Objects.equals(e.getCommission().getLabo().getId(), laboratoire.getId()))
                .orElseThrow(() -> ResourceNotFoundException.of("Evaluation", examinerId));
        if (!notificationRepository.existsByCandidatIdAndCommissionIdAndSujetIdAndType(
                examiner.getCandidat().getId(), examiner.getCommission().getId(),
                examiner.getSujet().getId(), "ENTRETIEN")) {
            Notification notification = new Notification();
            notification.setCandidat(examiner.getCandidat());
            notification.setCommission(examiner.getCommission());
            notification.setSujet(examiner.getSujet());
            notification.setType("ENTRETIEN");
            notification.setEtat("CREEE");
            notificationRepository.save(notification);
        }
    }

    public PageResponse<ResultatCandidatDto> resultats(Integer limit, Integer offset) {
        Laboratoire laboratoire = laboratoireCourant();
        List<Examiner> resultats = commissionRepository.findByLaboId(laboratoire.getId()).stream()
                .flatMap(commission -> examinerRepository.findByCommissionId(commission.getId()).stream())
                .toList();
        Page<Examiner> page = pageList(resultats, limit, offset);
        return PageResponse.of(page.map(ResultatCandidatDto::from));
    }

    public PageResponse<InscriptionPoleDto> inscrits(Integer limit, Integer offset) {
        Laboratoire laboratoire = laboratoireCourant();
        List<Inscription> inscriptions = inscriptionRepository.findAll().stream()
                .filter(i -> i.getSujet().getProfesseur().getLabo() != null
                        && Objects.equals(i.getSujet().getProfesseur().getLabo().getId(),
                        laboratoire.getId()))
                .toList();
        Page<Inscription> page = pageList(inscriptions, limit, offset);
        return PageResponse.of(page.map(InscriptionPoleDto::from));
    }

    @Transactional
    public int importerSujetsCsv(MultipartFile fichier) {
        Laboratoire laboratoire = laboratoireCourant();
        if (fichier == null || fichier.isEmpty()) {
            throw new BusinessException("Le fichier CSV est obligatoire");
        }
        String nom = fichier.getOriginalFilename();
        if (nom == null || !nom.toLowerCase().endsWith(".csv")) {
            throw new BusinessException("Le fichier doit avoir l'extension .csv");
        }
        int importes = 0;
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(fichier.getInputStream(), StandardCharsets.UTF_8))) {
            String ligne;
            Map<String, Integer> colonnesEntete = null;
            int numeroLigne = 0;
            while ((ligne = reader.readLine()) != null) {
                numeroLigne++;
                if (colonnesEntete == null) {
                    if (ligne.startsWith("\uFEFF")) ligne = ligne.substring(1);
                    List<String> entetes = parseCsvLine(ligne, numeroLigne);
                    colonnesEntete = new HashMap<>();
                    Set<String> autorisees = Set.of(
                            "titre", "description", "formationdoctoraleid",
                            "professeurid", "codirecteurid", "publier");
                    for (int index = 0; index < entetes.size(); index++) {
                        String entete = entetes.get(index).trim().toLowerCase(Locale.ROOT);
                        if (!autorisees.contains(entete)
                                || colonnesEntete.putIfAbsent(entete, index) != null) {
                            throw new BusinessException("Entete CSV invalide a la colonne " + (index + 1));
                        }
                    }
                    if (!colonnesEntete.keySet().containsAll(
                            Set.of("titre", "formationdoctoraleid", "professeurid"))) {
                        throw new BusinessException(
                                "Entetes CSV requis : titre, formationDoctoraleId, professeurId");
                    }
                    continue;
                }
                if (ligne.isBlank()) continue;
                List<String> valeurs = parseCsvLine(ligne, numeroLigne);
                if (valeurs.size() != colonnesEntete.size()) {
                    throw new BusinessException("Nombre de colonnes invalide a la ligne " + numeroLigne);
                }
                String titre = valeurCsv(valeurs, colonnesEntete, "titre");
                if (titre.isBlank()) {
                    throw new BusinessException("Le titre est obligatoire a la ligne " + numeroLigne);
                }
                String description = colonneOptionnelle(valeurs, colonnesEntete, "description");
                Long formationId = parseId(
                        valeurCsv(valeurs, colonnesEntete, "formationdoctoraleid"),
                        "formationDoctoraleId");
                Long professeurId = parseId(
                        valeurCsv(valeurs, colonnesEntete, "professeurid"), "professeurId");
                String coDirecteur = colonneOptionnelle(valeurs, colonnesEntete, "codirecteurid");
                Long coDirecteurId = coDirecteur == null || coDirecteur.isBlank()
                        ? null : parseId(coDirecteur, "coDirecteurId");
                String publierValeur = colonneOptionnelle(valeurs, colonnesEntete, "publier");
                if (publierValeur != null && !publierValeur.isBlank()
                        && parseBoolean(publierValeur, numeroLigne)) {
                    throw new BusinessException("Ligne " + numeroLigne
                            + " : seul le directeur de pole peut publier un sujet (laisser publier vide ou false)");
                }
                SujetRequest request = new SujetRequest(
                        titre, description, formationId, coDirecteurId, professeurId);
                creerSujet(request);
                importes++;
            }
        } catch (java.io.IOException cause) {
            throw new IllegalStateException("Impossible de lire le fichier CSV", cause);
        }
        if (importes == 0) {
            throw new BusinessException("Aucun sujet a importer dans le CSV");
        }
        return importes;
    }

    private List<String> parseCsvLine(String ligne, int numeroLigne) {
        List<String> valeurs = new ArrayList<>();
        StringBuilder valeur = new StringBuilder();
        boolean entreGuillemets = false;
        boolean guillemetFerme = false;
        for (int index = 0; index < ligne.length(); index++) {
            char caractere = ligne.charAt(index);
            if (entreGuillemets) {
                if (caractere == '"' && index + 1 < ligne.length()
                        && ligne.charAt(index + 1) == '"') {
                    valeur.append('"');
                    index++;
                } else if (caractere == '"') {
                    entreGuillemets = false;
                    guillemetFerme = true;
                } else {
                    valeur.append(caractere);
                }
            } else if (caractere == ',') {
                valeurs.add(valeur.toString().trim());
                valeur.setLength(0);
                guillemetFerme = false;
            } else if (caractere == '"') {
                if (!valeur.toString().isBlank() || guillemetFerme) {
                    throw new BusinessException("Guillemets CSV invalides a la ligne " + numeroLigne);
                }
                valeur.setLength(0);
                entreGuillemets = true;
            } else if (guillemetFerme && !Character.isWhitespace(caractere)) {
                throw new BusinessException("Guillemets CSV invalides a la ligne " + numeroLigne);
            } else if (!guillemetFerme) {
                valeur.append(caractere);
            }
        }
        if (entreGuillemets) {
            throw new BusinessException("Guillemets CSV non fermes a la ligne " + numeroLigne);
        }
        valeurs.add(valeur.toString().trim());
        return valeurs;
    }

    private String valeurCsv(List<String> valeurs, Map<String, Integer> entetes, String nom) {
        return valeurs.get(entetes.get(nom));
    }

    private String colonneOptionnelle(List<String> valeurs, Map<String, Integer> entetes, String nom) {
        Integer index = entetes.get(nom);
        return index == null ? null : valeurs.get(index);
    }

    private boolean parseBoolean(String valeur, int numeroLigne) {
        if (valeur.equalsIgnoreCase("true")) return true;
        if (valeur.equalsIgnoreCase("false")) return false;
        throw new BusinessException("Valeur invalide pour publier a la ligne " + numeroLigne);
    }

    private Long parseId(String valeur, String champ) {
        try {
            return Long.valueOf(valeur);
        } catch (NumberFormatException cause) {
            throw new BusinessException("Valeur invalide pour " + champ);
        }
    }

    public ResponseEntity<byte[]> pvGlobal() {
        Laboratoire laboratoire = laboratoireCourant();
        List<Commission> commissions = commissionRepository.findByLaboId(laboratoire.getId());
        List<Examiner> evaluations = commissions.stream()
                .flatMap(commission -> examinerRepository.findByCommissionId(commission.getId()).stream())
                .toList();
        Map<String, List<Examiner>> evaluationsParCandidatSujet = new HashMap<>();
        for (Examiner evaluation : evaluations) {
            evaluationsParCandidatSujet.computeIfAbsent(
                    cleCandidatSujet(evaluation.getCandidat().getId(), evaluation.getSujet().getId()),
                    ignored -> new ArrayList<>()).add(evaluation);
        }

        List<CommissionPvPdf.Ligne> lignes = new ArrayList<>();
        Set<String> candidaturesAvecEvaluation = new HashSet<>();
        for (Postuler candidature : postulerRepository.findBySujetProfesseurLaboId(laboratoire.getId())) {
            String cle = cleCandidatSujet(candidature.getCandidat().getId(),
                    candidature.getSujet().getId());
            List<Examiner> evaluationsCandidat = evaluationsParCandidatSujet.get(cle);
            if (evaluationsCandidat == null || evaluationsCandidat.isEmpty()) {
                lignes.add(lignePv(null, candidature.getSujet(), candidature.getSujet().getProfesseur(),
                        candidature.getCandidat()));
                continue;
            }
            candidaturesAvecEvaluation.add(cle);
            evaluationsCandidat.forEach(evaluation ->
                    lignes.add(lignePv(evaluation, candidature.getSujet(),
                            candidature.getSujet().getProfesseur(), candidature.getCandidat())));
        }
        for (Examiner evaluation : evaluations) {
            String cle = cleCandidatSujet(evaluation.getCandidat().getId(), evaluation.getSujet().getId());
            if (!candidaturesAvecEvaluation.contains(cle)) {
                lignes.add(lignePv(evaluation, evaluation.getSujet(),
                        evaluation.getSujet().getProfesseur(), evaluation.getCandidat()));
            }
        }

        byte[] pdf = CommissionPvPdf.generer(
                "Proces-verbal global - " + laboratoire.getNomLaboratoire(),
                "Laboratoire: " + laboratoire.getNomLaboratoire(),
                lignes);
        return PdfReport.telecharger(pdf, "pv-global-labo-" + laboratoire.getId() + ".pdf");
    }

    private CommissionPvPdf.Ligne lignePv(Examiner evaluation, Sujet sujet,
                                           Professeur professeur, Candidat candidat) {
        Commission commission = evaluation == null ? null : evaluation.getCommission();
        String membres = commission == null ? "-" : commission.getProfesseurs().stream()
                .map(membre -> nom(membre) + ": __________")
                .sorted()
                .reduce((a, b) -> a + "\n" + b)
                .orElse("-");
        String notes = evaluation == null ? "-" : "Dossier=" + valeur(evaluation.getNoteDossier())
                + " / Ecrit=" + valeur(evaluation.getNoteEcrite())
                + " / Oral=" + valeur(evaluation.getNoteEntretien());
        String langues = evaluation == null ? "-" : valeur(evaluation.getLangueDossier())
                + " / " + valeur(evaluation.getLangueEntretien());
        return new CommissionPvPdf.Ligne(
                nom(candidat),
                valeur(candidat.getCne()),
                valeur(sujet.getTitre()),
                nom(professeur),
                commission == null ? "-" : valeur(commission.getDateCommission()) + " "
                        + valeur(commission.getHeure()) + " / " + valeur(commission.getLieu()),
                membres,
                notes,
                langues,
                evaluation == null ? "-" : valeur(evaluation.getDecision())
        );
    }

    private String cleCandidatSujet(Long candidatId, Long sujetId) {
        return candidatId + ":" + sujetId;
    }

    private String nom(Professeur professeur) {
        return professeur == null || professeur.getUser() == null ? "—"
                : professeur.getUser().getLastName() + " " + professeur.getUser().getFirstName();
    }

    private String nom(Candidat candidat) {
        return candidat == null || candidat.getUser() == null ? "—"
                : candidat.getUser().getLastName() + " " + candidat.getUser().getFirstName();
    }

    private String valeur(Object value) {
        return value == null ? "-" : value.toString();
    }

    private <T> Page<T> pageList(List<T> source, Integer limit, Integer offset) {
        var pageable = OffsetPageRequest.of(limit, offset);
        int start = (int) pageable.getOffset();
        int end = Math.min(start + pageable.getPageSize(), source.size());
        if (start >= source.size()) return new PageImpl<>(List.of(), pageable, source.size());
        return new PageImpl<>(source.subList(start, end), pageable, source.size());
    }
}
