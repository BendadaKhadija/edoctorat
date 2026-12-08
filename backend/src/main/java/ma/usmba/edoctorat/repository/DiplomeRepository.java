package ma.usmba.edoctorat.repository;

import ma.usmba.edoctorat.entity.Diplome;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DiplomeRepository extends JpaRepository<Diplome, Long> {

    List<Diplome> findByCandidatId(Long candidatId);
}
