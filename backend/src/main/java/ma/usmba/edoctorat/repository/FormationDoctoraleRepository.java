package ma.usmba.edoctorat.repository;

import ma.usmba.edoctorat.entity.FormationDoctorale;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FormationDoctoraleRepository extends JpaRepository<FormationDoctorale, Long> {

    List<FormationDoctorale> findByCedId(Long cedId);

    List<FormationDoctorale> findByCoordonnateurId(Long professeurId);
}
