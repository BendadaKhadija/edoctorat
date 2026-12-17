package ma.usmba.edoctorat.repository;

import ma.usmba.edoctorat.entity.CommissionSelection;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CommissionSelectionRepository extends JpaRepository<CommissionSelection, Long> {

    List<CommissionSelection> findByCommissionIdAndSujetId(Long commissionId, Long sujetId);

    List<CommissionSelection> findBySujetId(Long sujetId);

    Optional<CommissionSelection> findByCommissionIdAndSujetIdAndCandidatId(
            Long commissionId, Long sujetId, Long candidatId);

    boolean existsByCommissionIdAndSujetIdAndVerrouilleeTrue(Long commissionId, Long sujetId);
}
