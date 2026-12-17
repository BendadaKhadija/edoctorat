package ma.usmba.edoctorat.repository;

import ma.usmba.edoctorat.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findByCandidatId(Long candidatId);

    boolean existsByCandidatIdAndCommissionIdAndSujetIdAndType(
            Long candidatId, Long commissionId, Long sujetId, String type);

    @Modifying
    @Query(value = "INSERT INTO candidat_notification " +
            "(type, etat, dateEnvoi, candidat_id, commission_id, sujet_id) " +
            "VALUES ('CONVOCATION_ENTRETIEN', 'CREEE', NULL, :candidatId, :commissionId, :sujetId) " +
            "ON DUPLICATE KEY UPDATE id = id", nativeQuery = true)
    int creerConvocationSiAbsente(@Param("candidatId") Long candidatId,
                                  @Param("commissionId") Long commissionId,
                                  @Param("sujetId") Long sujetId);
}
