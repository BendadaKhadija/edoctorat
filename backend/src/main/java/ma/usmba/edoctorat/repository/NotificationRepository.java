package ma.usmba.edoctorat.repository;

import ma.usmba.edoctorat.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findByCandidatId(Long candidatId);
}
