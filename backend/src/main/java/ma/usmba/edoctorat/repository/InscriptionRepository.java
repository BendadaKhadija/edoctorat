package ma.usmba.edoctorat.repository;

import ma.usmba.edoctorat.entity.Inscription;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;

public interface InscriptionRepository extends JpaRepository<Inscription, Long> {

    List<Inscription> findBySujetProfesseurId(Long professeurId);

    Page<Inscription> findByValiderFalse(Pageable pageable);

    boolean existsByCandidatIdAndSujetId(Long candidatId, Long sujetId);

    List<Inscription> findByCandidatId(Long candidatId);

    boolean existsBySujetId(Long sujetId);

    Page<Inscription> findBySujetFormationDoctoraleCedId(Long cedId, Pageable pageable);

    List<Inscription> findBySujetFormationDoctoraleCedIdOrderById(Long cedId);

    Page<Inscription> findBySujetFormationDoctoraleIdIn(List<Long> formationIds, Pageable pageable);
}
