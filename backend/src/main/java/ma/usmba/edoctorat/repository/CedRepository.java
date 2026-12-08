package ma.usmba.edoctorat.repository;

import ma.usmba.edoctorat.entity.Ced;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CedRepository extends JpaRepository<Ced, Long> {

    Optional<Ced> findByDirecteurId(Long professeurId);
}
