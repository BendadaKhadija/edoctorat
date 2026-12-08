package ma.usmba.edoctorat.repository;

import ma.usmba.edoctorat.entity.Calendrier;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CalendrierRepository extends JpaRepository<Calendrier, Integer> {
}
