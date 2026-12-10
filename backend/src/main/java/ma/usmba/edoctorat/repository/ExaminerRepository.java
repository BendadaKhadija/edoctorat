package ma.usmba.edoctorat.repository;

import ma.usmba.edoctorat.entity.Examiner;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;
import java.util.Optional;

public interface ExaminerRepository extends JpaRepository<Examiner, Long> {

    List<Examiner> findByCommissionId(Long commissionId);

    List<Examiner> findByCommissionProfesseursId(Long professeurId);

    List<Examiner> findByCandidatId(Long candidatId);

    List<Examiner> findByDecisionAndValiderTrue(String decision);

    List<Examiner> findByDecisionAndValiderTrueAndPublierFalse(String decision);

    Optional<Examiner> findFirstByCandidatIdAndSujetId(Long candidatId, Long sujetId);

    Page<Examiner> findBySujetFormationDoctoraleCedId(Long cedId, Pageable pageable);
}