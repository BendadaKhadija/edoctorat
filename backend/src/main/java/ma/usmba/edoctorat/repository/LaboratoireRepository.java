package ma.usmba.edoctorat.repository;

import ma.usmba.edoctorat.entity.Laboratoire;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface LaboratoireRepository extends JpaRepository<Laboratoire, Long> {

    Optional<Laboratoire> findByDirecteurId(Long professeurId);
}
