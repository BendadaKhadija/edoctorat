package ma.usmba.edoctorat.commission;

import ma.usmba.edoctorat.commission.dto.CommissionDto;
import ma.usmba.edoctorat.commission.dto.CommissionRequest;
import ma.usmba.edoctorat.common.BusinessException;
import ma.usmba.edoctorat.common.OffsetPageRequest;
import ma.usmba.edoctorat.common.PageResponse;
import ma.usmba.edoctorat.common.ResourceNotFoundException;
import ma.usmba.edoctorat.entity.Commission;
import ma.usmba.edoctorat.entity.Examiner;
import ma.usmba.edoctorat.entity.Postuler;
import ma.usmba.edoctorat.entity.Sujet;
import ma.usmba.edoctorat.entity.Laboratoire;
import ma.usmba.edoctorat.entity.Professeur;
import ma.usmba.edoctorat.publics.dto.RefDto;
import ma.usmba.edoctorat.repository.CommissionRepository;
import ma.usmba.edoctorat.repository.CommissionSelectionRepository;
import ma.usmba.edoctorat.repository.PostulerRepository;
import ma.usmba.edoctorat.repository.SujetRepository;
import ma.usmba.edoctorat.repository.ExaminerRepository;
import ma.usmba.edoctorat.repository.LaboratoireRepository;
import ma.usmba.edoctorat.repository.ProfesseurRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

/** Commissions du laboratoire dont le professeur connecté est directeur. */
@Service
@Transactional(readOnly = true)
public class CommissionService {

    private final CommissionRepository commissionRepository;
    private final LaboratoireRepository laboratoireRepository;
    private final ProfesseurRepository professeurRepository;
    private final ExaminerRepository examinerRepository;
    private final SujetRepository sujetRepository;
    private final PostulerRepository postulerRepository;
    private final CommissionSelectionRepository selectionRepository;

    public CommissionService(CommissionRepository commissionRepository, LaboratoireRepository laboratoireRepository,
                             ProfesseurRepository professeurRepository, ExaminerRepository examinerRepository,
                             SujetRepository sujetRepository, PostulerRepository postulerRepository,
                             CommissionSelectionRepository selectionRepository) {
        this.commissionRepository = commissionRepository;
        this.laboratoireRepository = laboratoireRepository;
        this.professeurRepository = professeurRepository;
        this.examinerRepository = examinerRepository;
        this.sujetRepository = sujetRepository;
        this.postulerRepository = postulerRepository;
        this.selectionRepository = selectionRepository;
    }

    public PageResponse<CommissionDto> list(Long directeurId, Integer limit, Integer offset) {
        Laboratoire labo = laboDuDirecteur(directeurId);
        return PageResponse.of(commissionRepository.findByLaboId(labo.getId(), OffsetPageRequest.of(limit, offset)),
                this::toDto);
    }

    @Transactional
    public CommissionDto create(Long directeurId, CommissionRequest request) {
        Laboratoire labo = laboDuDirecteur(directeurId);
        Commission commission = new Commission();
        commission.setLabo(labo);
        List<Sujet> sujets = apply(commission, request, labo);
        Commission enregistree = commissionRepository.save(commission);
        lierSujets(enregistree, sujets);
        return toDto(enregistree);
    }

    @Transactional
    public CommissionDto update(Long directeurId, Long id, CommissionRequest request) {
        Laboratoire labo = laboDuDirecteur(directeurId);
        Commission commission = commissionDuLabo(id, labo);
        List<Sujet> sujets = apply(commission, request, labo);
        lierSujets(commission, sujets);
        return toDto(commission);
    }

    @Transactional
    public void delete(Long directeurId, Long id) {
        Laboratoire labo = laboDuDirecteur(directeurId);
        Commission commission = commissionDuLabo(id, labo);
        List<Examiner> examens = examinerRepository.findByCommissionId(id);
        if (examens.stream().anyMatch(CommissionService::dejaTraite)
                || examens.stream().anyMatch(e -> !selectionRepository
                        .findByCommissionIdAndSujetId(id, e.getSujet().getId()).isEmpty())) {
            throw new BusinessException(HttpStatus.CONFLICT,
                    "Impossible de supprimer : des candidats sont convoqués à cette commission");
        }
        examinerRepository.deleteAll(examens);
        commissionRepository.delete(commission);
    }

    private List<Sujet> apply(Commission commission, CommissionRequest request, Laboratoire labo) {
        List<Long> ids = request.professeurs().stream().distinct().toList();
        List<Professeur> professeurs = professeurRepository.findAllById(ids);
        if (professeurs.size() != ids.size()) {
            throw new BusinessException("Professeur introuvable dans la liste");
        }
        boolean horsLabo = professeurs.stream()
                .anyMatch(p -> p.getLabo() == null || !Objects.equals(p.getLabo().getId(), labo.getId()));
        if (horsLabo) {
            throw new BusinessException("Tous les professeurs doivent appartenir au laboratoire");
        }
        commission.setDateCommission(request.dateCommission());
        commission.setHeure(request.heure());
        commission.setLieu(request.lieu().trim());
        List<Sujet> sujets = sujetsDuLabo(request.sujets(), labo);
        Set<Professeur> membres = new HashSet<>(professeurs);
        for (Sujet sujet : sujets) {
            // Le prof du sujet fait automatiquement partie de la commission
            membres.add(sujet.getProfesseur());
            if (sujet.getCoDirecteur() != null) membres.add(sujet.getCoDirecteur());
        }
        commission.setProfesseurs(membres);
        return sujets;
    }

    private List<Sujet> sujetsDuLabo(List<Long> sujetIds, Laboratoire labo) {
        if (sujetIds == null) return null; // null = on ne touche pas aux sujets
        List<Long> ids = sujetIds.stream().distinct().toList();
        List<Sujet> sujets = sujetRepository.findAllById(ids);
        if (sujets.size() != ids.size()) {
            throw new BusinessException("Sujet introuvable dans la liste");
        }
        boolean horsLabo = sujets.stream().anyMatch(s -> s.getProfesseur().getLabo() == null
                || !Objects.equals(s.getProfesseur().getLabo().getId(), labo.getId()));
        if (horsLabo) {
            throw new BusinessException("Tous les sujets doivent appartenir au laboratoire");
        }
        return sujets;
    }

    /**
     * Un sujet appartient à une commission par ses lignes "examiner" (une par candidat ayant postulé),
     * comme dans l'ancien eDoctorat. On crée les lignes manquantes et on retire celles des sujets
     * enlevés, tant qu'elles n'ont ni note ni décision.
     */
    private void lierSujets(Commission commission, List<Sujet> sujets) {
        if (sujets == null) return;
        Set<Long> gardes = sujets.stream().map(Sujet::getId).collect(Collectors.toSet());
        List<Examiner> existants = examinerRepository.findByCommissionId(commission.getId());

        List<Examiner> aRetirer = new ArrayList<>();
        for (Examiner e : existants) {
            if (gardes.contains(e.getSujet().getId())) continue;
            if (dejaTraite(e) || !selectionRepository
                    .findByCommissionIdAndSujetId(commission.getId(), e.getSujet().getId()).isEmpty()) {
                throw new BusinessException(HttpStatus.CONFLICT,
                        "Impossible de retirer le sujet « " + e.getSujet().getTitre()
                                + " » : la sélection ou l'évaluation a commencé");
            }
            aRetirer.add(e);
        }
        examinerRepository.deleteAll(aRetirer);

        Set<String> dejaLa = existants.stream()
                .map(e -> e.getSujet().getId() + "-" + e.getCandidat().getId())
                .collect(Collectors.toSet());
        List<Examiner> nouveaux = new ArrayList<>();
        for (Sujet sujet : sujets) {
            for (Postuler p : postulerRepository.findBySujetProfesseurId(sujet.getProfesseur().getId())) {
                if (!p.getSujet().getId().equals(sujet.getId())) continue;
                if (!dejaLa.add(sujet.getId() + "-" + p.getCandidat().getId())) continue;
                Examiner e = new Examiner();
                e.setCommission(commission);
                e.setSujet(sujet);
                e.setCandidat(p.getCandidat());
                e.setPublier(false);
                e.setValider(false);
                nouveaux.add(e);
            }
        }
        examinerRepository.saveAll(nouveaux);
    }

    private static boolean dejaTraite(Examiner e) {
        return Boolean.TRUE.equals(e.getValider()) || e.getDecision() != null
                || e.getNoteDossier() != null || e.getNoteEntretien() != null || e.getNoteEcrite() != null;
    }

    private Laboratoire laboDuDirecteur(Long directeurId) {
        return laboratoireRepository.findByDirecteurId(directeurId)
                .orElseThrow(() -> new BusinessException(HttpStatus.FORBIDDEN,
                        "Vous n'êtes directeur d'aucun laboratoire"));
    }

    private Commission commissionDuLabo(Long id, Laboratoire labo) {
        return commissionRepository.findById(id)
                .filter(c -> Objects.equals(c.getLabo().getId(), labo.getId()))
                .orElseThrow(() -> ResourceNotFoundException.of("Commission", id));
    }

    private CommissionDto toDto(Commission c) {
        List<RefDto> sujets = c.getId() == null ? List.of() : examinerRepository.findByCommissionId(c.getId()).stream()
                .map(e -> e.getSujet())
                .distinct()
                .map(s -> new RefDto(s.getId(), s.getTitre()))
                .toList();
        return CommissionDto.from(c, sujets);
    }
}
