package ma.usmba.edoctorat.repository;

import ma.usmba.edoctorat.entity.Etablissement;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EtablissementRepository extends JpaRepository<Etablissement, String> {
}
