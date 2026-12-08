package ma.usmba.edoctorat.repository;

import ma.usmba.edoctorat.entity.Examiner;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;

public interface ExaminerRepository extends JpaRepository<Examiner, Long> {

    List<Examiner> findByCommissionId(Long commissionId);

    List<Examiner> findByCommissionProfesseursId(Long professeurId);

    List<Examiner> findByCandidatId(Long candidatId);

    List<Examiner> findByDecisionAndValiderTrue(String decision);

    Page<Examiner> findBySujetFormationDoctoraleCedId(Long cedId, Pageable pageable);
}
