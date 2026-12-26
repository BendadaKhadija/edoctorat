package ma.usmba.edoctorat.repository;

import ma.usmba.edoctorat.entity.Sujet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;

public interface SujetRepository extends JpaRepository<Sujet, Long> {

    Page<Sujet> findByPublierTrue(Pageable pageable);

    Page<Sujet> findByPublierTrueAndFormationDoctoraleId(Long formationId, Pageable pageable);
    Page<Sujet> findByPublierTrueAndTitreContainingIgnoreCase(String titre, Pageable pageable);

    List<Sujet> findByProfesseurIdOrCoDirecteurId(Long professeurId, Long coDirecteurId);

    long countByProfesseurId(Long professeurId);

    List<Sujet> findByPublierFalse();

    List<Sujet> findByIdInAndPublierFalse(List<Long> ids);

    Page<Sujet> findByProfesseurLaboId(Long laboId, Pageable pageable);

    Page<Sujet> findByFormationDoctoraleCedId(Long cedId, Pageable pageable);
}