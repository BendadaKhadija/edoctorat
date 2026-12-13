package ma.usmba.edoctorat.commission;

import ma.usmba.edoctorat.commission.dto.CommissionDto;
import ma.usmba.edoctorat.commission.dto.CommissionRequest;
import ma.usmba.edoctorat.common.BusinessException;
import ma.usmba.edoctorat.common.OffsetPageRequest;
import ma.usmba.edoctorat.common.PageResponse;
import ma.usmba.edoctorat.common.ResourceNotFoundException;
import ma.usmba.edoctorat.entity.Commission;
import ma.usmba.edoctorat.entity.Laboratoire;
import ma.usmba.edoctorat.entity.Professeur;
import ma.usmba.edoctorat.publics.dto.RefDto;
import ma.usmba.edoctorat.repository.CommissionRepository;
import ma.usmba.edoctorat.repository.ExaminerRepository;
import ma.usmba.edoctorat.repository.LaboratoireRepository;
import ma.usmba.edoctorat.repository.ProfesseurRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Objects;

/** Commissions du laboratoire dont le professeur connecté est directeur. */
@Service
@Transactional(readOnly = true)
public class CommissionService {

    private final CommissionRepository commissionRepository;
    private final LaboratoireRepository laboratoireRepository;
    private final ProfesseurRepository professeurRepository;
    private final ExaminerRepository examinerRepository;

    public CommissionService(CommissionRepository commissionRepository, LaboratoireRepository laboratoireRepository,
                             ProfesseurRepository professeurRepository, ExaminerRepository examinerRepository) {
        this.commissionRepository = commissionRepository;
        this.laboratoireRepository = laboratoireRepository;
        this.professeurRepository = professeurRepository;
        this.examinerRepository = examinerRepository;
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
        apply(commission, request, labo);
        return toDto(commissionRepository.save(commission));
    }

    @Transactional
    public CommissionDto update(Long directeurId, Long id, CommissionRequest request) {
        Laboratoire labo = laboDuDirecteur(directeurId);
        Commission commission = commissionDuLabo(id, labo);
        apply(commission, request, labo);
        return toDto(commission);
    }

    @Transactional
    public void delete(Long directeurId, Long id) {
        Laboratoire labo = laboDuDirecteur(directeurId);
        Commission commission = commissionDuLabo(id, labo);
        if (!examinerRepository.findByCommissionId(id).isEmpty()) {
            throw new BusinessException(HttpStatus.CONFLICT,
                    "Impossible de supprimer : des candidats sont convoqués à cette commission");
        }
        commissionRepository.delete(commission);
    }

    private void apply(Commission commission, CommissionRequest request, Laboratoire labo) {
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
        commission.setProfesseurs(new HashSet<>(professeurs));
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
