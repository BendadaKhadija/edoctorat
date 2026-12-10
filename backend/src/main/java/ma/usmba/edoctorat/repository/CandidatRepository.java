package ma.usmba.edoctorat.repository;

import ma.usmba.edoctorat.entity.Candidat;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CandidatRepository extends JpaRepository<Candidat, Long> {

    Optional<Candidat> findByUserId(Integer userId);

    boolean existsByCne(String cne);
}
