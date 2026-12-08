package ma.usmba.edoctorat.repository;

import ma.usmba.edoctorat.entity.Postuler;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;

public interface PostulerRepository extends JpaRepository<Postuler, Long> {

    List<Postuler> findByCandidatId(Long candidatId);

    long countByCandidatId(Long candidatId);

    boolean existsByCandidatIdAndSujetId(Long candidatId, Long sujetId);

    List<Postuler> findBySujetProfesseurId(Long professeurId);

    List<Postuler> findBySujetProfesseurLaboId(Long laboId);

    Page<Postuler> findBySujetFormationDoctoraleCedId(Long cedId, Pageable pageable);
}
