package ma.usmba.edoctorat.repository;

import jakarta.persistence.LockModeType;
import ma.usmba.edoctorat.entity.CommissionSelectionWorkflow;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CommissionSelectionWorkflowRepository
        extends JpaRepository<CommissionSelectionWorkflow, Long> {

    Optional<CommissionSelectionWorkflow> findByCommissionIdAndSujetId(
            Long commissionId, Long sujetId);

    List<CommissionSelectionWorkflow> findBySujetId(Long sujetId);

    @Modifying
    @Query(value = "insert into professeur_selection_workflow " +
            "(commission_id, sujet_id, verrouillee) values (:commissionId, :sujetId, 0) " +
            "on duplicate key update id = id", nativeQuery = true)
    void creerSiAbsent(@Param("commissionId") Long commissionId,
                       @Param("sujetId") Long sujetId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select workflow from CommissionSelectionWorkflow workflow " +
            "where workflow.commission.id = :commissionId and workflow.sujet.id = :sujetId")
    Optional<CommissionSelectionWorkflow> findByCommissionIdAndSujetIdForUpdate(
            @Param("commissionId") Long commissionId,
            @Param("sujetId") Long sujetId);
}
