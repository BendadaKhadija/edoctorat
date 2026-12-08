package ma.usmba.edoctorat.repository;

import ma.usmba.edoctorat.entity.Annexe;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AnnexeRepository extends JpaRepository<Annexe, Long> {

    List<Annexe> findByDiplomeId(Long diplomeId);
}
