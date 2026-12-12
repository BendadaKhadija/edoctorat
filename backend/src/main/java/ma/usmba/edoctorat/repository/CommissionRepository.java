package ma.usmba.edoctorat.repository;

import ma.usmba.edoctorat.entity.Commission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;

public interface CommissionRepository extends JpaRepository<Commission, Long> {

    List<Commission> findByLaboId(Long laboId);

    Page<Commission> findByLaboId(Long laboId, Pageable pageable);

    List<Commission> findByProfesseursId(Long professeurId);

    Page<Commission> findByLaboCedId(Long cedId, Pageable pageable);
}
