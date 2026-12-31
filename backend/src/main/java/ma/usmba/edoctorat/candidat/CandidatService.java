package ma.usmba.edoctorat.candidat;
import ma.usmba.edoctorat.candidat.dto.InscriptionDto;
import ma.usmba.edoctorat.common.Decision;
import ma.usmba.edoctorat.candidat.dto.CandidatInfoRequest;
import ma.usmba.edoctorat.candidat.dto.CandidatProfileDto;
import ma.usmba.edoctorat.repository.CandidatRepository;
import ma.usmba.edoctorat.repository.PaysRepository;
import ma.usmba.edoctorat.entity.Examiner;
import ma.usmba.edoctorat.entity.Inscription;
import ma.usmba.edoctorat.repository.ExaminerRepository;
import ma.usmba.edoctorat.repository.InscriptionRepository;
import ma.usmba.edoctorat.candidat.dto.CandidatInfoDto;
import ma.usmba.edoctorat.candidat.dto.DiplomeDto;
import ma.usmba.edoctorat.candidat.dto.DiplomeRequest;
import ma.usmba.edoctorat.candidat.dto.NotificationDto;
import ma.usmba.edoctorat.candidat.dto.PostulerDto;
import ma.usmba.edoctorat.candidat.dto.PostulerRequest;
import ma.usmba.edoctorat.candidat.dto.SujetDto;
import ma.usmba.edoctorat.common.BusinessException;
import ma.usmba.edoctorat.common.FileStorageService;
import ma.usmba.edoctorat.common.OffsetPageRequest;
import ma.usmba.edoctorat.common.PageResponse;
import ma.usmba.edoctorat.common.NotificationType;
import ma.usmba.edoctorat.common.ResourceNotFoundException;
import ma.usmba.edoctorat.entity.Annexe;
import ma.usmba.edoctorat.entity.Candidat;
import ma.usmba.edoctorat.entity.Diplome;
import ma.usmba.edoctorat.entity.Postuler;
import ma.usmba.edoctorat.entity.Sujet;
import ma.usmba.edoctorat.repository.CalendrierRepository;
import ma.usmba.edoctorat.repository.DiplomeRepository;
import ma.usmba.edoctorat.repository.NotificationRepository;
import ma.usmba.edoctorat.repository.PostulerRepository;
import ma.usmba.edoctorat.repository.SujetRepository;
import ma.usmba.edoctorat.security.CurrentUserService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;

/** Espace candidat : informations, parcours, sujets, candidatures, notifications. */
@Service
@Transactional(readOnly = true)
public class CandidatService {

    /** Types d annexes, repris de l ancien front (TypeAnnexeEnum). */
    private static final String ANNEXE_DIPLOME = "diplome";
    private static final String ANNEXE_RELEVE = "releve";

    private final CurrentUserService utilisateurCourant;
    private final SujetRepository sujetRepository;
    private final DiplomeRepository diplomeRepository;
    private final PostulerRepository postulerRepository;
    private final NotificationRepository notificationRepository;
    private final CalendrierRepository calendrierRepository;
    private final FileStorageService fileStorageService;
    private final InscriptionRepository inscriptionRepository;
    private final ExaminerRepository examinerRepository;
    private final PaysRepository paysRepository;
    private final CandidatRepository candidatRepository;

    @Value("${app.max-sujet-postuler:3}")
    private int maxSujetPostuler;

    public CandidatService(CurrentUserService utilisateurCourant,
                           SujetRepository sujetRepository,
                           DiplomeRepository diplomeRepository,
                           PostulerRepository postulerRepository,
                           NotificationRepository notificationRepository,
                           CalendrierRepository calendrierRepository,
                           FileStorageService fileStorageService,
                           InscriptionRepository inscriptionRepository,
                           ExaminerRepository examinerRepository,
                           PaysRepository paysRepository,
                           CandidatRepository candidatRepository) {
        this.utilisateurCourant = utilisateurCourant;
        this.sujetRepository = sujetRepository;
        this.diplomeRepository = diplomeRepository;
        this.postulerRepository = postulerRepository;
        this.notificationRepository = notificationRepository;
        this.calendrierRepository = calendrierRepository;
        this.fileStorageService = fileStorageService;
        this.inscriptionRepository = inscriptionRepository;
        this.examinerRepository = examinerRepository;
        this.paysRepository = paysRepository;
        this.candidatRepository = candidatRepository;
    }

    private Long monId() {
        return utilisateurCourant.getCurrentCandidat().getId();
    }

    // ------------------------------------------------------------------ lecture

    /** GET /api/candidat-info/ */
    public CandidatInfoDto mesInfos() {
        return CandidatInfoDto.from(utilisateurCourant.getCurrentCandidat());
    }

    /** GET /api/get-published-subjects/ */
    public PageResponse<SujetDto> sujetsPublies(Integer limit, Integer offset,
                                                Long formationDoctorale, String recherche) {
        var pagination = OffsetPageRequest.of(limit, offset, Sort.by("titre"));

        Page<Sujet> page;
        if (formationDoctorale != null) {
            page = sujetRepository.findByPublierTrueAndFormationDoctoraleId(formationDoctorale, pagination);
        } else if (recherche != null && !recherche.isBlank()) {
            page = sujetRepository.findByPublierTrueAndTitreContainingIgnoreCase(recherche.trim(), pagination);
        } else {
            page = sujetRepository.findByPublierTrue(pagination);
        }

        return PageResponse.of(page, SujetDto::from);
    }

    /** GET /api/candidat-parcours/ */
    public List<DiplomeDto> monParcours() {
        return diplomeRepository.findByCandidatId(monId()).stream().map(DiplomeDto::from).toList();
    }

    /** GET /api/candidat-postules/ */
    public List<PostulerDto> mesCandidatures() {
        return postulerRepository.findByCandidatId(monId()).stream().map(PostulerDto::from).toList();
    }

    /** GET /api/get-candidat-notifications/ */
    public List<NotificationDto> mesNotifications() {
        Long moi = monId();
        Set<Long> sujetsInscrits = inscriptionRepository.findByCandidatId(moi).stream()
                .map(i -> i.getSujet().getId()).collect(java.util.stream.Collectors.toSet());
        return notificationRepository.findByCandidatId(moi).stream().map(n -> {
            Long sujetId = n.getSujet() == null ? null : n.getSujet().getId();
            String decision = sujetId == null || !NotificationType.RESULTAT.equals(n.getType()) ? null
                    : examinerRepository.findFirstByCandidatIdAndSujetId(moi, sujetId)
                            .filter(e -> Boolean.TRUE.equals(e.getPublier()))
                            .map(Examiner::getDecision).orElse(null);
            return NotificationDto.from(n, decision, sujetId != null && sujetsInscrits.contains(sujetId));
        }).toList();
    }

    // ------------------------------------------------------------------ parcours

    /** POST /api/candidat-parcours/ */
    @Transactional
    public DiplomeDto ajouterDiplome(DiplomeRequest requete,
                                     MultipartFile diplomeFile,
                                     MultipartFile releveFile) {
        Candidat moi = utilisateurCourant.getCurrentCandidat();

        // Un seul diplome par type : on ne passe pas deux fois le baccalaureat.
        boolean dejaPresent = diplomeRepository.findByCandidatId(moi.getId()).stream()
                .anyMatch(d -> requete.type().equalsIgnoreCase(d.getType()));
        if (dejaPresent) {
            throw new BusinessException(HttpStatus.CONFLICT,
                    "Vous avez deja enregistre un diplome de type " + requete.type() + ".");
        }

        Diplome diplome = new Diplome();
        diplome.setCandidat(moi);
        appliquer(requete, diplome);
        remplacerAnnexe(diplome, ANNEXE_DIPLOME, diplomeFile);
        remplacerAnnexe(diplome, ANNEXE_RELEVE, releveFile);

        return DiplomeDto.from(diplomeRepository.save(diplome));
    }

    /** PUT /api/candidat-parcours/{id}/ */
    @Transactional
    public DiplomeDto modifierDiplome(Long id, DiplomeRequest requete,
                                      MultipartFile diplomeFile, MultipartFile releveFile) {
        Diplome diplome = monDiplome(id);
        appliquer(requete, diplome);
        // Fichier absent = on garde l ancien.
        remplacerAnnexe(diplome, ANNEXE_DIPLOME, diplomeFile);
        remplacerAnnexe(diplome, ANNEXE_RELEVE, releveFile);

        return DiplomeDto.from(diplomeRepository.save(diplome));
    }

    /** DELETE /api/candidat-parcours/{id}/ */
    @Transactional
    public void supprimerDiplome(Long id) {
        Diplome diplome = monDiplome(id);
        // On efface aussi les PDF du disque, sinon ils restent orphelins dans uploads/.
        diplome.getAnnexes().forEach(a -> fileStorageService.delete(a.getPathFile()));
        diplomeRepository.delete(diplome);
    }

    /** Retrouve un diplome en verifiant qu il appartient bien au candidat connecte. */
    private Diplome monDiplome(Long id) {
        Diplome diplome = diplomeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Diplome introuvable : " + id));

        if (!diplome.getCandidat().getId().equals(monId())) {
            throw new BusinessException(HttpStatus.FORBIDDEN, "Ce diplome n est pas le votre.");
        }
        return diplome;
    }

    /** Recopie les champs du formulaire dans l entite. */
    private static void appliquer(DiplomeRequest r, Diplome d) {
        d.setIntitule(r.intitule());
        d.setType(r.type());
        d.setDateCommission(r.dateCommission());
        d.setMention(r.mention());
        d.setPays(r.pays());
        d.setEtablissement(r.etablissement());
        d.setSpecialite(r.specialite());
        d.setVille(r.ville());
        d.setProvince(r.province());
        d.setMoyenGenerale(r.moyenGenerale());
    }

    /** Enregistre le fichier et remplace l annexe de ce type. Aucun fichier envoye : on ne touche a rien. */
    private void remplacerAnnexe(Diplome diplome, String typeAnnexe, MultipartFile fichier) {
        if (fichier == null || fichier.isEmpty()) {
            return;
        }

        diplome.getAnnexes().removeIf(ancienne -> {
            if (typeAnnexe.equals(ancienne.getTypeAnnexe())) {
                fileStorageService.delete(ancienne.getPathFile());
                return true;
            }
            return false;
        });

        Annexe annexe = new Annexe();
        annexe.setDiplome(diplome);
        annexe.setTypeAnnexe(typeAnnexe);
        annexe.setTitre(typeAnnexe + " - " + diplome.getType());
        annexe.setPathFile(fileStorageService.store(fichier, "diplomes"));
        diplome.getAnnexes().add(annexe);
    }

    // ------------------------------------------------------------- candidatures

    /**
     * Le calendrier doit etre ouvert pour les candidats.
     * Regle du prof : "une fois le delai ecoule, tu ne peux plus modifier le choix".
     */
    private void verifierPeriodeCandidature() {
        LocalDate aujourdHui = LocalDate.now();

        boolean ouverte = calendrierRepository.findAll().stream()
                .filter(c -> "candidat".equalsIgnoreCase(c.getPour()))
                .filter(c -> c.getAction() != null
                        && c.getAction().toLowerCase().contains("candidature"))
                .anyMatch(c -> !aujourdHui.isBefore(c.getDateDebut())
                        && !aujourdHui.isAfter(c.getDateFin()));

        if (!ouverte) {
            throw new BusinessException("La periode de candidature est fermee.");
        }
    }

    /** POST /api/candidat-postules/ */
    @Transactional
    public PostulerDto postuler(PostulerRequest requete) {
        verifierPeriodeCandidature();

        Candidat moi = utilisateurCourant.getCurrentCandidat();

        Sujet sujet = sujetRepository.findById(requete.sujetId())
                .orElseThrow(() -> new ResourceNotFoundException("Sujet introuvable : " + requete.sujetId()));

        if (!Boolean.TRUE.equals(sujet.getPublier())) {
            throw new BusinessException("Ce sujet n est pas publie.");
        }

        // Memes regles que l inscription : un candidat = un sujet, un sujet = un inscrit.
        if (!inscriptionRepository.findByCandidatId(moi.getId()).isEmpty()) {
            throw new BusinessException(HttpStatus.CONFLICT, "Vous etes deja inscrit sur un sujet.");
        }
        if (inscriptionRepository.existsBySujetId(sujet.getId())) {
            throw new BusinessException(HttpStatus.CONFLICT, "Ce sujet est deja pourvu.");
        }

        if (postulerRepository.existsByCandidatIdAndSujetId(moi.getId(), sujet.getId())) {
            throw new BusinessException(HttpStatus.CONFLICT, "Vous avez deja postule a ce sujet.");
        }

        if (postulerRepository.countByCandidatId(moi.getId()) >= maxSujetPostuler) {
            throw new BusinessException(
                    "Vous ne pouvez pas postuler a plus de " + maxSujetPostuler + " sujets.");
        }

        Postuler candidature = new Postuler();
        candidature.setCandidat(moi);
        candidature.setSujet(sujet);

        return PostulerDto.from(postulerRepository.save(candidature));
    }

    /** DELETE /api/candidat-postules/{id}/ */
    @Transactional
    public void retirerCandidature(Long id) {
        verifierPeriodeCandidature();

        Postuler candidature = postulerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Candidature introuvable : " + id));

        // Controle de propriete : on ne retire que SES candidatures.
        if (!candidature.getCandidat().getId().equals(monId())) {
            throw new BusinessException(HttpStatus.FORBIDDEN, "Cette candidature n est pas la votre.");
        }

        postulerRepository.delete(candidature);
    }
    // -------------------------------------------------------------- inscription

    /**
     * POST /api/add-inscription/{sujetId}/
     *
     * Regle du prof : un candidat peut etre admis sur plusieurs sujets, mais il ne
     * s inscrit que sur UN seul. En choisissant, il se desiste des autres, dont les
     * places redeviennent libres pour la liste d attente.
     */
    @Transactional
    public InscriptionDto sInscrire(Long sujetId) {
        Candidat moi = utilisateurCourant.getCurrentCandidat();

        // 1. Un candidat ne s inscrit que sur un seul sujet.
        if (!inscriptionRepository.findByCandidatId(moi.getId()).isEmpty()) {
            throw new BusinessException(HttpStatus.CONFLICT, "Vous etes deja inscrit sur un sujet.");
        }

        // 2. Il faut etre admis en liste principale sur CE sujet, et le resultat doit etre publie.
        Examiner admission = examinerRepository.findFirstByCandidatIdAndSujetId(moi.getId(), sujetId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Aucun resultat pour ce sujet : " + sujetId));

        boolean admis = Decision.LISTE_PRINCIPALE.equals(admission.getDecision())
                && Boolean.TRUE.equals(admission.getValider())
                && Boolean.TRUE.equals(admission.getPublier());

        if (!admis) {
            throw new BusinessException(HttpStatus.FORBIDDEN,
                    "Vous n etes pas admis en liste principale sur ce sujet.");
        }

        // 3. Un sujet = un seul inscrit.
        if (inscriptionRepository.existsBySujetId(sujetId)) {
            throw new BusinessException(HttpStatus.CONFLICT, "Ce sujet est deja pourvu.");
        }

        Inscription inscription = new Inscription();
        inscription.setCandidat(moi);
        inscription.setSujet(admission.getSujet());
        inscription.setDateDiposeDossier(LocalDate.now());
        inscription.setValider(false);   // la scolarite validera le dossier au depot
        Inscription enregistree = inscriptionRepository.save(inscription);

        // 4. Je me desiste de mes autres sujets : leurs places redeviennent libres.
        List<Postuler> autres = postulerRepository.findByCandidatId(moi.getId()).stream()
                .filter(p -> !p.getSujet().getId().equals(sujetId))
                .toList();
        postulerRepository.deleteAll(autres);

        return InscriptionDto.from(enregistree);
    }
    // ------------------------------------------------------- informations / dossier

    /** PUT /api/candidat-info/ : le candidat met a jour son dossier. */
    @Transactional
    public CandidatInfoDto modifierMesInfos(CandidatInfoRequest r,
                                            MultipartFile pathPhoto, MultipartFile pathCv) {
        Candidat moi = utilisateurCourant.getCurrentCandidat();

        // Le CNE identifie le candidat : il ne peut pas prendre celui d un autre.
        if (!r.cne().equals(moi.getCne()) && candidatRepository.existsByCne(r.cne())) {
            throw new BusinessException(HttpStatus.CONFLICT,
                    "Ce CNE est deja utilise par un autre candidat.");
        }

        moi.setPays(paysRepository.findByNom(r.pays())
                .orElseThrow(() -> new ResourceNotFoundException("Pays inconnu : " + r.pays())));

        moi.setCne(r.cne());
        moi.setCin(r.cin());
        moi.setNomCandidatAr(r.nomCandidatAr());
        moi.setPrenomCandidatAr(r.prenomCandidatAr());
        moi.setAdresse(r.adresse());
        moi.setAdresseAr(r.adresseAr());
        moi.setSexe(r.sexe());
        moi.setVilleDeNaissance(r.villeDeNaissance());
        moi.setVilleDeNaissanceAr(r.villeDeNaissanceAr());
        moi.setVille(r.ville());
        moi.setDateDeNaissance(r.dateDeNaissance());
        moi.setTypeDeHandiCape(r.typeDeHandiCape());
        moi.setAcademie(r.academie());
        moi.setTelCandidat(r.telCandidat());
        moi.setSituationFamiliale(r.situation_familiale());
        moi.setFonctionaire(Boolean.TRUE.equals(r.fonctionnaire()));

        // Le nom et le prenom vivent sur le compte, pas sur la fiche candidat.
        moi.getUser().setLastName(r.nom());
        moi.getUser().setFirstName(r.prenom());

        if (pathPhoto != null && !pathPhoto.isEmpty()) {
            fileStorageService.delete(moi.getPathPhoto());
            moi.setPathPhoto(fileStorageService.store(pathPhoto, "photos"));
        }
        if (pathCv != null && !pathCv.isEmpty()) {
            fileStorageService.delete(moi.getPathCv());
            moi.setPathCv(fileStorageService.store(pathCv, "cv"));
        }

        return CandidatInfoDto.from(candidatRepository.save(moi));
    }

    /**
     * GET /api/get-candidat-profile/{id} : le dossier complet d un candidat.
     * Appele par les professeurs et les membres de commission.
     */
    public CandidatProfileDto profilCandidat(Long candidatId) {
        Candidat c = candidatRepository.findById(candidatId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Candidat introuvable : " + candidatId));

        List<DiplomeDto> diplomes = diplomeRepository.findByCandidatId(candidatId)
                .stream().map(DiplomeDto::from).toList();

        return new CandidatProfileDto(CandidatInfoDto.from(c), diplomes);
    }
}