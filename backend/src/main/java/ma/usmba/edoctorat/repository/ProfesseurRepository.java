package ma.usmba.edoctorat.repository;

import ma.usmba.edoctorat.entity.Professeur;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ProfesseurRepository extends JpaRepository<Professeur, Long> {

    Optional<Professeur> findByUserId(Integer userId);

    List<Professeur> findByLaboId(Long laboId);
}
